"""⟦Fills your tables with the data of Sao Mai Express, read from data/.|||Đổ dữ liệu của Sao Mai Express, đọc từ data/, vào các bảng của bạn.⟧

from stock import fill
fill(engine, Base.metadata)

⟦Every table with the name depots, people, parcels or events is made new and filled.|||Bảng nào tên là depots, people, parcels hay events thì được tạo lại và đổ đầy.⟧
⟦Only the columns you have declared are used; other tables are made new, but empty.|||Chỉ lấy những cột bạn đã khai; bảng khác thì tạo lại và để trống.⟧
"""

from datetime import date, datetime

from sqlalchemy import Engine, MetaData, insert

from world import rows

READ = {
    date: date.fromisoformat,
    datetime: datetime.fromisoformat,
    object: str,  # ⟦SQLModel does not say more about its texts|||SQLModel không nói gì hơn về các cột chữ của nó⟧
}


def fill(engine: Engine, metadata: MetaData) -> None:
    metadata.drop_all(engine)
    metadata.create_all(engine)
    pour(engine, metadata)


def pour(engine: Engine, metadata: MetaData) -> None:
    """⟦puts the data into tables that are there already and empty|||đổ dữ liệu vào các bảng đã có sẵn và đang trống⟧"""
    with engine.begin() as connection:
        for table in metadata.sorted_tables:
            if table.name not in ("depots", "people", "parcels", "events"):
                continue
            columns = {
                column.name: READ.get(kind := column.type.python_type, kind)
                for column in table.columns
            }
            values = [
                {
                    name: read(row[name]) if row[name] else None
                    for name, read in columns.items()
                    if name in row
                }
                for row in rows(table.name)
            ]
            connection.execute(insert(table), values)
