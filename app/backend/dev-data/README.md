# 開発用のサンプルデータ

CSV一括取込（API 10.1）とフロアマップを試すためのサンプル。**開発用のテストデータで、アプリには同梱されない**
（`src/main/resources` の外に置いてある）。

| ファイル | 内容 |
| --- | --- |
| `employees_sample_20.csv` | 20名。**全件が正常に取り込める** |
| `employees_sample_errors.csv` | 8行。1件だけ正常で、**7件はわざと不正**。エラー表示の確認用 |
| `floor_mock_employees.sql` | フロアマップの席を埋めるモック社員105名 |

## モック社員を入れる

`app/backend/dev-data` で実行する。何度流しても重複しない。

```bash
docker exec -i spring-react-db psql -U user -d db < floor_mock_employees.sql
```

ログインはできない（アカウント未作成の状態）。社員番号は `EMP97xxx`。

## CSVの使い方

動作確認画面（`/backend-screens.html`）の「社員情報管理 → CSV取込・出力」でアップロードする。
取込は非同期なので、受付後に表示される job_id で結果を確認する。

curl から試す場合：

```bash
TOKEN=...   # 山本（ADMIN）でログインして取得
curl -X POST http://localhost:8081/v1/employees/import \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@employees_sample_20.csv"
```

## employees_sample_20.csv の中身

実際の運用に寄せて、以下をばらしてある。

- 電話番号なしが8名（任意項目なので空欄でよい）
- 役職なしが2名（空欄＝役職なし。社長は作っていない）
- 雇用形態は正社員を多めに、契約・派遣・アルバイトを混ぜている
- 入社日は半分を4月1日に寄せ、残りは不定期
- 座席は5名だけ指定（**空席だったID 1 / 2 / 7 / 11 / 12**）

> **座席IDは環境によって変わる。**
> 使用中の座席を指定すると、その行だけ「指定された座席は既に他の社員に割り当てられています」
> となって失敗する。シードを作り直した直後以外は、座席列を空にして取り込むのが安全。

## employees_sample_errors.csv で確認できること

| 行 | わざと入れた不正 | 返るメッセージ |
| --- | --- | --- |
| 1 | （正常） | 成功する |
| 2 | 日付が `2026/04/01` | hire_date は YYYY-MM-DD の形式で指定してください |
| 3 | `department_id=999` | 指定された部署が存在しません |
| 4 | 社員番号が `EMP00001` と重複 | この社員番号は既に登録されています |
| 5 | メールが既存と重複 | このメールアドレスは既に登録されています |
| 6 | 氏名が空 | 取り込めませんでした |
| 7 | 列が4つしかない | 列数が足りません（4列、必要なのは10列） |
| 8 | 使用中の座席 `seat_id=6` | 指定された座席は既に他の社員に割り当てられています |

**1件でも不正な行があっても、正常な行は取り込まれる**（行単位で処理する）。
上のファイルでは 8行中1件成功・7件失敗になる。

> **行6のメッセージだけ具体的でない。**
> 必須項目の欠落は「取り込めませんでした」としか返らず、どの項目が足りないか分からない。
> 他の行はどれも理由が特定できるので、ここだけ揃っていない。

## 取り込んだ後の戻し方

```bash
docker exec spring-react-db psql -U user -d db -c "
DELETE FROM auth_tokens WHERE employee_id IN (SELECT employee_id FROM employees WHERE employee_code LIKE 'EMP95%' OR employee_code LIKE 'EMP96%');
DELETE FROM employees WHERE employee_code LIKE 'EMP95%' OR employee_code LIKE 'EMP96%';
DELETE FROM import_jobs;"
```

モック社員だけを消すとき（サンクスや変更申請で使った社員がいると、外部キー制約で失敗し何も消えない）：

```bash
docker exec spring-react-db psql -U user -d db -c "DELETE FROM employees WHERE employee_code LIKE 'EMP97%';"
```

社員番号を、CSVは `EMP95xxx` / `EMP96xxx`、モック社員は `EMP97xxx` にしてあるのは、**シードの `EMP000xx` と区別して
まとめて消せるようにするため。**
