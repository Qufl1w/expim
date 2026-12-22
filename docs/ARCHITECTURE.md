# Задание №1. Архитектура и структура данных

В [прототипе](../README.md) данные вводятся вручную и хранятся в SQLite. Ниже описана рабочая версия для компании. Я бы оставил одно приложение на Next.js и TypeScript, разделил его на модули и использовал PostgreSQL. Так один разработчик сможет обновлять систему целиком, а изменения заказа, остатков и себестоимости можно будет записывать одной транзакцией.

## Как движутся данные

```mermaid
flowchart TD
    OZ[Ozon API] --> Import[Загрузка по расписанию]
    WB[Wildberries API] --> Import
    Import --> Raw[Исходные ответы в PostgreSQL]
    Raw --> Map[Сопоставление артикулов с товарами]
    Map --> Orders[Продажи и возвраты]
    Map --> Finance[Выручка и расходы]
    Buy[Поступления от поставщиков] --> Warehouse[Склад и партии FIFO]
    Orders --> Warehouse
    Orders --> Finance
    Warehouse --> Reports[Расчёт остатков и прибыли]
    Finance --> Reports
    Reports --> Dashboard[Дашборд руководителя]
    Reports --> Alerts[Уведомления]
```

Все модули используют одну базу. Исходные ответы площадок сохраняем до обработки, чтобы можно было повторить загрузку из сохранённых данных после исправления ошибки в коде.

## Как связаны товары, продажи и деньги

1. **Товар.** У одной карточки в `products` может быть несколько артикулов в `marketplace_listings`. По паре «площадка + артикул» находим внутренний товар. Если соответствия нет, сохраняем исходную запись и показываем её менеджеру для привязки.
2. **Поступление.** Каждая закупка создаёт партию со своей датой, ценой и количеством. В этом примере у площадок общий склад.
3. **Продажа.** Заказ состоит из позиций. Для каждой позиции выбираем доступные к моменту продажи партии этого товара по дате поступления, затем по ID. В одной транзакции уменьшаем остатки и сохраняем, сколько единиц взяли из каждой партии. Если товара не хватает, отменяем списание и отмечаем расхождение.
4. **Финансы.** Выручка, комиссия, логистика и реклама записываются отдельно. Комиссия может прийти позже продажи. Выручку учитываем один раз по финансовым операциям, цену из заказа используем для сверки.
5. **Возврат.** Возврат денег и приёмку товара отмечаем отдельно. После проверки на склад возвращаем только пригодные к продаже единицы по исходной себестоимости. Обратную логистику учитываем как расход.

Например, продали две единицы товара А из партий по 800 и 1 000 ₽. Для этой продажи есть две строки в `fifo_allocations`. Если вернули одну единицу, в `return_allocations` указываем, какое списание она отменяет. Если точно определить партию нельзя, нужно заранее согласовать правило частичного возврата, например сначала отменять последнее списание этой продажи.

## Структура базы данных

```sql

-- 1. Единый справочник наших товаров
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    internal_sku VARCHAR(64) UNIQUE NOT NULL,
    name TEXT NOT NULL
);

-- 2. Привязка товара к разным артикулам на Ozon и Wildberries
CREATE TABLE marketplace_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    marketplace VARCHAR(16) NOT NULL CHECK (marketplace IN ('ozon', 'wb')),
    external_sku VARCHAR(128) NOT NULL,
    barcode VARCHAR(64),
    UNIQUE (marketplace, external_sku)
);

-- 3. Партии поступления товаров (для расчёта FIFO)
CREATE TABLE stock_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    received_at TIMESTAMPTZ NOT NULL,
    qty_initial INT NOT NULL CHECK (qty_initial > 0),
    qty_remaining INT NOT NULL CHECK (qty_remaining BETWEEN 0 AND qty_initial),
    unit_cost NUMERIC(12, 2) NOT NULL
);
CREATE INDEX idx_batches_fifo ON stock_batches (product_id, received_at ASC, id ASC);

-- 4. Заказы (продажи) с маркетплейсов
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    marketplace VARCHAR(16) NOT NULL,
    external_order_id VARCHAR(128) NOT NULL,
    sold_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'sold',
    UNIQUE (marketplace, external_order_id)
);

-- 5. Товары внутри заказа
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    sale_price NUMERIC(12, 2) NOT NULL
);

-- 6. Таблица списаний по FIFO (показывает, из какой партии пошла каждая продажа)
CREATE TABLE fifo_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    batch_id UUID NOT NULL REFERENCES stock_batches(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(12, 2) NOT NULL
);

-- 7. Все денежные операции (выручка, комиссия, логистика, реклама, возвраты)
CREATE TABLE financial_operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id),
    product_id UUID REFERENCES products(id),
    marketplace VARCHAR(16) NOT NULL,
    operation_type VARCHAR(32) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    operation_date DATE NOT NULL,
    external_operation_id VARCHAR(255) NOT NULL,
    UNIQUE (marketplace, external_operation_id)
);

-- 8. Исходные ответы площадок, в том числе ещё не разобранные записи
CREATE TABLE raw_marketplace_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    marketplace VARCHAR(16) NOT NULL,
    endpoint TEXT NOT NULL,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    payload JSONB NOT NULL
);

-- 9. Одна строка на возвращённую позицию заказа
CREATE TABLE returns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID NOT NULL REFERENCES order_items(id),
    external_return_id TEXT NOT NULL,
    returned_at TIMESTAMPTZ NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    UNIQUE (order_item_id, external_return_id)
);

-- 10. Из каких списаний восстановлена себестоимость возврата
CREATE TABLE return_allocations (
    return_id UUID NOT NULL REFERENCES returns(id),
    allocation_id UUID NOT NULL REFERENCES fifo_allocations(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    restocked_at TIMESTAMPTZ,
    PRIMARY KEY (return_id, allocation_id)
);
```

При записи возврата проверяем, что списания относятся к той же позиции заказа и суммарно не возвращено больше, чем продано. Дата `restocked_at` заполняется при фактической приёмке на склад. До этого момента товар недоступен для продажи.

## Загрузка и исправления задним числом

Для Ozon и WB нужны отдельные модули загрузки. У каждого свои форматы данных, правила постраничной выдачи и лимиты запросов. Внутри приложения оба используют общий формат заказов, возвратов и начислений. Повторные запросы и сверка описаны в [задании №3](./OPERATIONS.md).

Если изменилась комиссия, обновляем финансовую запись и отчёт за затронутый период. Если изменилась дата, цена или количество товара в партии, восстанавливаем остатки перед самой ранней затронутой датой и повторяем движения товара по порядку. Учитываем продажи и возвраты, пересоздаём связи со списаниями и обновляем итоги в одной транзакции. Пока идёт пересчёт, другие записи по этому товару ждут его завершения.

## Как подключить новые модули

Для отчётов можно сделать SQL-представления с готовыми показателями. Тогда новый график или AI-помощник сможет получить те же цифры через API без собственной реализации FIFO. Для уведомлений достаточно сохранять события вместе с изменениями в базе. Фоновая задача прочитает их и отправит сообщение, например когда запасов осталось на пять дней.
