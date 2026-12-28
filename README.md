# Internship Application Tracker

Локальный трекер откликов на стажировки. Помогает хранить компании, вакансии и статусы в SQLite, фильтровать записи и выгружать данные в CSV.

## Запуск

Нужен Python 3.10 или новее. Внешние зависимости отсутствуют.

```bash
python app.py add "Acme" "Junior Analyst" --url "https://example.com/job"
python app.py status 1 applied
python app.py list --status applied
python app.py stats
python app.py export applications.csv
```

Статусы — `saved`, `applied`, `interview`, `offer`, `rejected`. База создаётся в текущей папке. Для отдельной базы передайте `--db path/to/file.db` перед командой. Экспорт создаёт новый файл и не перезаписывает существующий.

## Проверка

```bash
python -m unittest -v
```

Тесты используют базу в памяти. Проверяются добавление, фильтрация, смена статуса, статистика, обработка неверных данных, параметры SQL, CSV и запуск CLI.

## Реализация

- Python, argparse, sqlite3, csv, unittest.
- SQL-запросы используют параметры для пользовательских значений.
- База и CSV исключены из Git через .gitignore.
- Проект работает локально и не требует учётных данных.

Примеры компаний в инструкции вымышлены.
