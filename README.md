# フロンティア社員情報管理システム

チームA / 社内向けの社員情報管理システム。社員検索・座席マップ・サンクスメッセージなどを提供する。

| | 技術 |
| --- | --- |
| フロントエンド | React 19 + TypeScript + Vite |
| バックエンド | Spring Boot 4 (Java 21) + Spring Data JPA + Spring Security |
| データベース | PostgreSQL 16 |
| 実行環境 | Docker Compose |

---

## 必要なもの

- **Docker Desktop**（これだけでOK。Java も Node もローカルには不要）
  - インストール後、Docker Desktop を**起動した状態**にしておくこと

---

## 初回セットアップ

### 1. リポジトリを取得する

```bash
git clone <このリポジトリのURL>
cd frontier
```

### 2. `.env` を作成する（**最重要・忘れやすい**）

`app/.env` には DB のパスワードなどを書く。**このファイルは Git にコミットされない**ため、
clone しただけでは存在しない。各自が自分の手元で作る必要がある。

```bash
cd app
cp .env.example .env
```

コピーするだけでよい。中身を書き換える必要はない（開発用の共通値が入っている）。

```
# app/.env
POSTGRES_USER=user
POSTGRES_PASSWORD=password
POSTGRES_DB=db
```

> **値は変更しないこと。**
> 変更すると既存の DB と食い違って接続できなくなる（下の「トラブルシューティング」参照）。

作成できたら、Git に含まれていないことを確認する。

```bash
git status
```

`.env` が一覧に出てこなければ正しい。`.env.example` はコミット対象なので出てきてよい。

### 3. 起動する

```bash
# app/ ディレクトリで実行する
docker compose up -d --build
```

初回はイメージのビルドで**5〜10分**かかる。2回目以降は `--build` なしで数十秒で起動する。

### 4. 起動を確認する

```bash
docker compose ps
```

3つとも `Up` になっていればOK（`db` は `Up (healthy)` になるまで10秒ほどかかる）。

```
NAME              SERVICE    STATUS
react-frontend    frontend   Up
spring-backend    backend    Up
spring-react-db   db         Up (healthy)
```

ブラウザで http://localhost:5174 を開き、画面が表示されれば完了。

---

## アクセス先

| 対象 | URL / 接続先 | 備考 |
| --- | --- | --- |
| フロントエンド | http://localhost:5174 | 開発はここを見る |
| バックエンドAPI | http://localhost:8081 | **401 が返るのが正常**（Spring Security の初期状態） |
| データベース | `localhost:5433` | DBクライアントから接続する場合。ユーザー/DB名はどちらも `.env` の値 |

> **ポート番号について**
> ホスト側とコンテナ内でポートが異なる。混同しやすいので注意。
> - ブラウザ・DBクライアントなど**手元のPCから** → `5174` / `8081` / `5433`
> - **コンテナ同士**（Vite のプロキシ設定など） → `frontend:5173` / `backend:8080` / `db:5432`

フロントから API を叩くときは `fetch('/api/employees')` と書く。
Vite が `backend:8080` に転送するので、CORS の設定は不要（[app/frontend/vite.config.ts](app/frontend/vite.config.ts) を参照）。

---

## バックエンドの動作確認ページ（開発用）

API を手で叩いて確認するためのページ。**製品の画面ではなく開発ツール**で、バックエンドの
動作確認専用。フロントエンドの実装とは無関係。

確認用のページは2枚ある。どちらも開発用で、`app/frontend/` には関係しない。

| ページ | URL | 用途 |
| --- | --- | --- |
| 動作確認画面 | http://localhost:8081/backend-screens.html | **画面を操作して確かめる。** 機能要件の9画面 |
| APIコンソール | http://localhost:8081/backend-console.html | **エンドポイントを選んで叩く。** 全76本 |

### 動作確認画面（backend-screens.html）

普通の操作でバックエンドの挙動を確かめる。機能要件の画面一覧にある9画面ぶんをタブで切り替える。

| タブ | 対応するAPI |
| --- | --- |
| 社員検索 | 2.1 |
| 座席図 | 4.1〜4.3 |
| サンクスメッセージ | 8.1〜8.3 |
| プロフィール編集 | 5.1 / 1.6（パスワード変更） |
| 変更申請 | 9.1〜9.4 |
| 社員情報管理（ADMIN） | 6.1〜6.9 / 10.1〜10.3 |
| アカウント作成 | 1.4 |
| ログイン | 1.1〜1.3 |
| 社員詳細 | 3.1 / 4.4 |

- 右上で **ADMIN / 一般社員 / 未ログイン** を切り替えると、同じ画面の見え方が変わる。
  未ログインで開けるのは、ログインとアカウント作成だけ。
  権限に応じてタブ自体も出し入れする（社員情報管理は ADMIN のときだけ出る）
- 一般社員で他人を開くと、メール・電話の欄が**キーごと消える**のが見える
- 退職者は一般社員だと検索に出ず、直接開くと404になる
- 渡辺で申請 → 山本に切り替えて承認 → **渡辺の情報が実際に変わる**、という流れを追える
- 「この項目は送らない」のチェックで、PATCH の挙動（送らない／null／空文字の違い）を試せる
- 画面下に**直前のリクエスト（メソッド・パス・ステータス・所要時間）**を常時表示する。
  クリックするとレスポンス本文が開く。画面のバグかAPIのバグかを切り分けるため
- 顔写真は前期スコープ外（決定事項7）なので、イニシャルを表示している

> **データが変わる操作が含まれる。**
> 社員の登録・更新・退職、CSV取込、サンクス送信、変更申請の承認、パスワード変更は
> 開発用DBを実際に書き換える。シード状態に戻したいときは
> `docker compose down -v && docker compose up -d` でボリュームごと作り直す。

### APIコンソール（backend-console.html）

- エンドポイント設計書の全76本を一覧から選んで実行できる（番号は設計書と同じ）
- ボタン1つでシードのアカウントにログインでき、以降は `Authorization` が自動で付く
- **ADMIN / 一般社員 / 未ログイン**を切り替えて、権限の違いを確認できる
- 参照系（GET）をまとめて実行してステータス一覧を出せる
- CSV の取込・出力も試せる（出力は BOM の有無と行数を表示する）

> **Java のコードと同じく、作り直しが必要。**
> このページは jar に同梱されるため、追加・変更したら
> `docker compose up -d --build backend` を実行しないと反映されない。

> **公開前に削除すること。**
> ページ自体は認証なしで誰でも開け、ログインすれば管理APIも実行できる。
> 社外に出す環境を作る場合は
> [app/backend/src/main/resources/static/](app/backend/src/main/resources/static/) 配下の
> `backend-screens.html` と `backend-console.html` を削除する
> （または dev プロファイルでのみ配信するよう設定する）。

---

## よく使うコマンド

すべて `app/` ディレクトリで実行する。

```bash
docker compose up -d              # 起動
docker compose down               # 停止（DBのデータは残る）
docker compose ps                 # 状態確認
docker compose logs -f backend    # ログを見る（backend / frontend / db）
docker compose up -d --build      # コードを変えた後に作り直す
```

- **フロントエンド**：ソースを保存すると自動で反映される（ホットリロード）。再起動不要
- **バックエンド**：Java のコードを変えたら `docker compose up -d --build backend` が必要

### API のテスト（Bruno）

起動中のバックエンドに対して、ログインの要否と権限を確かめる。データは書き換えない。

```bash
cd ../bruno
cp .env.example .env              # SEED_PASSWORD にシードのパスワードを書く
bru run -r --env local
```

### 開発用の社員データ（dev プロファイル）

開発用の社員10名は、`SPRING_PROFILES_ACTIVE=dev` のときだけ作られる。
`docker-compose.yml` で指定してあるので、`docker compose` で起動するぶんには何もしなくてよい。

- IDE や `./gradlew bootRun` で直接起動するときは、`SPRING_PROFILES_ACTIVE=dev` を付ける。
  付けずに開発用DBへつなぐと、適用済みの `V3` が見つからず起動に失敗する
- 逆に、dev を付けずに作ったDBを、あとから dev に切り替えることもできない（`V4` のあとに `V3` は流せず、
  起動に失敗する）。開発用のデータが要るなら、`docker compose down -v` でDBごと作り直す。
  **DBのデータは全部消える**ので、残したいデータがあれば先に控えを取る
- **外部に公開する環境では付けない。** 開発用の社員は共通のパスワードがこのリポジトリに書かれていて、
  ADMIN も含まれるため、誰でも管理者としてログインできてしまう。
  `docker-compose.yml` は開発用なので、公開にはそのまま使わない
- dev を付けない環境は、社員が0名の状態で始まる。最初の ADMIN は DB に直接登録し、
  本人がアカウント作成（`POST /v1/accounts`）でパスワードを決める

### DB に直接繋ぐ

```bash
docker exec -it spring-react-db psql -U user -d db
```

`\dt` でテーブル一覧、`\q` で終了。

---

## トラブルシューティング

### `.env` が無い、というエラーで起動しない

セットアップ手順 2 を実行していない。`cd app && cp .env.example .env` を実行する。

### DB に接続できない / 認証エラーが出る

`.env` の `POSTGRES_USER` や `POSTGRES_PASSWORD` を書き換えた場合に起きる。

PostgreSQL は**ボリュームが空の初回起動時にしかユーザーとパスワードを作らない**ため、
`.env` だけ変えても DB 側は古い値のまま残っている。

直すにはボリュームごと作り直す。**DB のデータは全部消える。**

```bash
docker compose down -v      # -v でボリュームも削除
docker compose up -d
```

### ポートが既に使われている、と言われる

`5174` / `8081` / `5433` のいずれかを他のアプリが使っている。
使用中のプロセスを止めるか、[app/docker-compose.yml](app/docker-compose.yml) の `ports` の**左側**の数字を変更する
（右側は変更しないこと）。

### とりあえず全部作り直したい

```bash
docker compose down -v
docker compose up -d --build
```

---

## ディレクトリ構成

```
frontier/
├── app/
│   ├── .env                 # 各自が作成（Git管理外）
│   ├── .env.example         # .env のひな形（Git管理）
│   ├── docker-compose.yml
│   ├── backend/             # Spring Boot
│   │   └── src/main/java/jp/co/frontier/ems/
│   └── frontend/            # React + Vite
│       └── src/
├── 要求定義書.md
├── 機能要件.md
├── API設計仕様書.md
├── DB設計書.md
├── エンドポイント設計書.md
├── テスト結果報告書.md
└── プロジェクト計画書テンプレート.md
```

---

## ドキュメント

| ファイル | 内容 |
| --- | --- |
| [要求定義書.md](要求定義書.md) | 目的・背景、ターゲット、ユースケース、業務フロー |
| [機能要件.md](機能要件.md) | 機能一覧、画面一覧、非機能要件 |
| [API設計仕様書.md](API設計仕様書.md) | エンドポイント定義、共通エラーコード、認証方式 |
| [DB設計書.md](DB設計書.md) | ER図、テーブル定義、制約・インデックス |
| [エンドポイント設計書.md](エンドポイント設計書.md) | 全エンドポイント一覧、URL設計ルール、実装フェーズ |
| [プロジェクト計画書テンプレート.md](プロジェクト計画書テンプレート.md) | スケジュール、体制 |
| [テスト結果報告書.md](テスト結果報告書.md) | 自動テスト228件の結果、確認できていない範囲、残課題 |
