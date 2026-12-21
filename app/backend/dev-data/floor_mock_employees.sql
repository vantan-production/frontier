-- ============================================================================
-- フロアマップ確認用のモック社員（105名）
--
-- **実在しない人のダミーデータ。** 手元の開発用DBにだけ、手で流す。
-- 自動テストが社員の人数を前提にしているため、マイグレーションには入れない。
--
-- ・V4 の座席配置が適用済みであること
-- ・何度流してもよい。社員番号・メール・座席のどれかが使用中の行は飛ばす
-- ・password_hash は NULL（アカウント未作成）なので、ログインはできない
-- ・人事部は決定事項3, 6 に合わせて ADMIN にする
-- ・employees_sample_20.csv が使う座席（3F-A05, 3F-A06, 2F-B04, 1F-C02, 1F-C03）は空けてある
-- ============================================================================

INSERT INTO employees (
    employee_code, name, name_kana, email, tel, hobby, hire_date,
    department_id, position_id, employment_type_id, seat_id, role
)
SELECT
    v.code, v.name, v.kana, v.email, v.tel, v.hobby, v.hire_date::date,
    d.department_id, p.position_id, et.employment_type_id, s.seat_id,
    CASE WHEN v.department = '人事部' THEN 'ADMIN' ELSE 'EMPLOYEE' END
FROM (VALUES
    ('EMP97001', '青木 直樹', 'あおき なおき', 'aoki.naoki@frontier.example.co.jp', '03-1234-1001', '料理', '2009-04-01', '人事部', '課長', '正社員', '3F-A07'),
    ('EMP97002', '秋山 千尋', 'あきやま ちひろ', 'akiyama.chihiro@frontier.example.co.jp', '03-1234-1002', '写真', '2022-04-01', '人事部', '一般', '契約社員', '3F-A08'),
    ('EMP97003', '浅井 浩二', 'あさい こうじ', 'asai.koji@frontier.example.co.jp', '03-1234-1003', '読書', '2023-04-01', '人事部', '一般', '正社員', '3F-B01'),
    ('EMP97004', '荒井 大樹', 'あらい だいき', 'arai.daiki@frontier.example.co.jp', '03-1234-1004', '登山', '2019-04-01', '人事部', '主任', '正社員', '3F-B02'),
    ('EMP97005', '安藤 沙織', 'あんどう さおり', 'ando.saori@frontier.example.co.jp', NULL, 'カフェ巡り', '2025-04-01', '人事部', '一般', '正社員', '3F-B03'),
    ('EMP97006', '飯田 拓也', 'いいだ たくや', 'iida.takuya@frontier.example.co.jp', '03-1234-1006', '釣り', '2020-07-01', '人事部', '一般', 'アルバイト', '3F-B04'),
    ('EMP97007', '池田 菜々子', 'いけだ ななこ', 'ikeda.nanako@frontier.example.co.jp', '03-1234-1007', 'ピアノ', '2016-04-01', '人事部', '主任', '正社員', '3F-B05'),
    ('EMP97008', '石井 智子', 'いしい ともこ', 'ishii.tomoko@frontier.example.co.jp', '03-1234-1008', 'サッカー観戦', '2022-04-01', '人事部', '一般', '正社員', '3F-B06'),
    ('EMP97009', '石川 雅人', 'いしかわ まさと', 'ishikawa.masato@frontier.example.co.jp', '03-1234-1009', 'ガーデニング', '2023-01-01', '人事部', '一般', '契約社員', '3F-B07'),
    ('EMP97010', '市川 楓', 'いちかわ かえで', 'ichikawa.kaede@frontier.example.co.jp', NULL, '旅行', '2012-04-01', '経営企画部', '課長', '正社員', '3F-C01'),
    ('EMP97011', '井上 亮', 'いのうえ りょう', 'inoue.ryo@frontier.example.co.jp', '03-1234-1011', 'ボードゲーム', '2020-04-01', '経営企画部', '主任', '正社員', '3F-C02'),
    ('EMP97012', '今井 早紀', 'いまい さき', 'imai.saki@frontier.example.co.jp', '03-1234-1012', NULL, '2020-04-01', '経営企画部', '一般', '正社員', '3F-C03'),
    ('EMP97013', '上田 理恵', 'うえだ りえ', 'ueda.rie@frontier.example.co.jp', '03-1234-1013', NULL, '2009-04-01', '総務部', '課長', '正社員', '3F-D01'),
    ('EMP97014', '内田 康平', 'うちだ こうへい', 'uchida.kohei@frontier.example.co.jp', '03-1234-1014', 'ランニング', '2017-04-01', '総務部', '主任', '正社員', '3F-D02'),
    ('EMP97015', '遠藤 美穂', 'えんどう みほ', 'endo.miho@frontier.example.co.jp', NULL, '料理', '2023-07-01', '総務部', '一般', '正社員', '3F-D03'),
    ('EMP97016', '大塚 和也', 'おおつか かずや', 'otsuka.kazuya@frontier.example.co.jp', '03-1234-1016', '写真', '2024-04-01', '総務部', '一般', '契約社員', '3F-D04'),
    ('EMP97017', '大野 真由美', 'おおの まゆみ', 'ono.mayumi@frontier.example.co.jp', '03-1234-1017', '読書', '2025-04-01', '総務部', '一般', '正社員', '3F-D06'),
    ('EMP97018', '岡田 葵', 'おかだ あおい', 'okada.aoi@frontier.example.co.jp', '03-1234-1018', '登山', '2020-01-01', '経営企画部', '一般', '派遣社員', '3F-E01'),
    ('EMP97019', '小川 陽介', 'おがわ ようすけ', 'ogawa.yosuke@frontier.example.co.jp', '03-1234-1019', 'カフェ巡り', '2016-04-01', '経営企画部', '主任', '正社員', '3F-E02'),
    ('EMP97020', '奥村 恵', 'おくむら めぐみ', 'okumura.megumi@frontier.example.co.jp', NULL, '釣り', '2022-04-01', '経営企画部', '一般', 'アルバイト', '3F-E03'),
    ('EMP97021', '片山 悠斗', 'かたやま ゆうと', 'katayama.yuto@frontier.example.co.jp', '03-1234-1021', 'ピアノ', '2023-04-01', '経営企画部', '一般', '正社員', '3F-E04'),
    ('EMP97022', '加藤 駿', 'かとう しゅん', 'kato.shun@frontier.example.co.jp', '03-1234-1022', 'サッカー観戦', '2024-04-01', '総務部', '一般', '正社員', '3F-F01'),
    ('EMP97023', '金子 結衣', 'かねこ ゆい', 'kaneko.yui@frontier.example.co.jp', '03-1234-1023', 'ガーデニング', '2020-04-01', '総務部', '主任', '正社員', '3F-F02'),
    ('EMP97024', '川口 直樹', 'かわぐち なおき', 'kawaguchi.naoki@frontier.example.co.jp', '03-1234-1024', '旅行', '2020-07-01', '総務部', '一般', '正社員', '3F-F04'),
    ('EMP97025', '菊地 千尋', 'きくち ちひろ', 'kikuchi.chihiro@frontier.example.co.jp', NULL, 'ボードゲーム', '2016-04-01', '総務部', '主任', '正社員', '3F-F05'),
    ('EMP97026', '木村 浩二', 'きむら こうじ', 'kimura.koji@frontier.example.co.jp', '03-1234-1026', NULL, '2022-04-01', '総務部', '一般', '正社員', '3F-F06'),
    ('EMP97027', '久保 大樹', 'くぼ だいき', 'kubo.daiki@frontier.example.co.jp', '03-1234-1027', NULL, '2023-01-01', '総務部', '一般', 'アルバイト', '3F-F07'),
    ('EMP97028', '黒田 沙織', 'くろだ さおり', 'kuroda.saori@frontier.example.co.jp', '03-1234-1028', 'ランニング', '2012-04-01', '営業部', '課長', '正社員', '3F-G01'),
    ('EMP97029', '近藤 拓也', 'こんどう たくや', 'kondo.takuya@frontier.example.co.jp', '03-1234-1029', '料理', '2020-04-01', '営業部', '主任', '正社員', '3F-G02'),
    ('EMP97030', '坂本 菜々子', 'さかもと ななこ', 'sakamoto.nanako@frontier.example.co.jp', NULL, '写真', '2020-04-01', '営業部', '一般', '契約社員', '3F-G03'),
    ('EMP97031', '桜井 智子', 'さくらい ともこ', 'sakurai.tomoko@frontier.example.co.jp', '03-1234-1031', '読書', '2021-04-01', '営業部', '一般', '正社員', '3F-G04'),
    ('EMP97032', '佐野 雅人', 'さの まさと', 'sano.masato@frontier.example.co.jp', '03-1234-1032', '登山', '2017-04-01', '営業部', '主任', '正社員', '3F-G05'),
    ('EMP97033', '島田 楓', 'しまだ かえで', 'shimada.kaede@frontier.example.co.jp', '03-1234-1033', 'カフェ巡り', '2023-07-01', '営業部', '一般', '正社員', '3F-G07'),
    ('EMP97034', '清水 亮', 'しみず りょう', 'shimizu.ryo@frontier.example.co.jp', '03-1234-1034', '釣り', '2024-04-01', '営業部', '一般', 'アルバイト', '3F-G08'),
    ('EMP97035', '杉山 早紀', 'すぎやま さき', 'sugiyama.saki@frontier.example.co.jp', NULL, 'ピアノ', '2013-04-01', '開発部', '課長', '正社員', '2F-A01'),
    ('EMP97036', '関 理恵', 'せき りえ', 'seki.rie@frontier.example.co.jp', '03-1234-1036', 'サッカー観戦', '2015-01-01', '開発部', '主任', '正社員', '2F-A02'),
    ('EMP97037', '高木 康平', 'たかぎ こうへい', 'takagi.kohei@frontier.example.co.jp', '03-1234-1037', 'ガーデニング', '2021-04-01', '開発部', '一般', '契約社員', '2F-A03'),
    ('EMP97038', '竹内 美穂', 'たけうち みほ', 'takeuchi.miho@frontier.example.co.jp', '03-1234-1038', '旅行', '2022-04-01', '開発部', '一般', '正社員', '2F-A04'),
    ('EMP97039', '千葉 和也', 'ちば かずや', 'chiba.kazuya@frontier.example.co.jp', '03-1234-1039', 'ボードゲーム', '2018-04-01', '開発部', '主任', '正社員', '2F-A05'),
    ('EMP97040', '土屋 真由美', 'つちや まゆみ', 'tsuchiya.mayumi@frontier.example.co.jp', NULL, NULL, '2024-04-01', '開発部', '一般', '正社員', '2F-A06'),
    ('EMP97041', '中島 葵', 'なかじま あおい', 'nakajima.aoi@frontier.example.co.jp', '03-1234-1041', NULL, '2025-04-01', '開発部', '一般', 'アルバイト', '2F-A08'),
    ('EMP97042', '西田 陽介', 'にしだ ようすけ', 'nishida.yosuke@frontier.example.co.jp', '03-1234-1042', 'ランニング', '2015-07-01', '開発部', '主任', '正社員', '2F-B05'),
    ('EMP97043', '野口 恵', 'のぐち めぐみ', 'noguchi.megumi@frontier.example.co.jp', '03-1234-1043', '料理', '2021-04-01', '開発部', '一般', '正社員', '2F-B06'),
    ('EMP97044', '長谷川 悠斗', 'はせがわ ゆうと', 'hasegawa.yuto@frontier.example.co.jp', '03-1234-1044', '写真', '2022-04-01', '開発部', '一般', '契約社員', '2F-B07'),
    ('EMP97045', '原田 駿', 'はらだ しゅん', 'harada.shun@frontier.example.co.jp', NULL, '読書', '2023-01-01', '開発部', '一般', '正社員', '2F-B08'),
    ('EMP97046', '平野 結衣', 'ひらの ゆい', 'hirano.yui@frontier.example.co.jp', '03-1234-1046', '登山', '2024-04-01', '開発部', '一般', '派遣社員', '2F-C01'),
    ('EMP97047', '福田 直樹', 'ふくだ なおき', 'fukuda.naoki@frontier.example.co.jp', '03-1234-1047', 'カフェ巡り', '2020-04-01', '開発部', '主任', '正社員', '2F-C02'),
    ('EMP97048', '藤井 千尋', 'ふじい ちひろ', 'fujii.chihiro@frontier.example.co.jp', '03-1234-1048', '釣り', '2020-04-01', '開発部', '一般', 'アルバイト', '2F-C04'),
    ('EMP97049', '星野 浩二', 'ほしの こうじ', 'hoshino.koji@frontier.example.co.jp', '03-1234-1049', 'ピアノ', '2021-04-01', '開発部', '一般', '正社員', '2F-D01'),
    ('EMP97050', '前田 大樹', 'まえだ だいき', 'maeda.daiki@frontier.example.co.jp', NULL, 'サッカー観戦', '2017-04-01', '開発部', '主任', '正社員', '2F-D02'),
    ('EMP97051', '松本 沙織', 'まつもと さおり', 'matsumoto.saori@frontier.example.co.jp', '03-1234-1051', 'ガーデニング', '2023-07-01', '開発部', '一般', '契約社員', '2F-D03'),
    ('EMP97052', '三浦 拓也', 'みうら たくや', 'miura.takuya@frontier.example.co.jp', '03-1234-1052', '旅行', '2024-04-01', '開発部', '一般', '正社員', '2F-D04'),
    ('EMP97053', '宮崎 菜々子', 'みやざき ななこ', 'miyazaki.nanako@frontier.example.co.jp', '03-1234-1053', 'ボードゲーム', '2020-04-01', '開発部', '主任', '正社員', '2F-D05'),
    ('EMP97054', '青木 理恵', 'あおき りえ', 'aoki.rie@frontier.example.co.jp', '03-1234-1054', NULL, '2020-01-01', '開発部', '一般', '正社員', '2F-D06'),
    ('EMP97055', '秋山 康平', 'あきやま こうへい', 'akiyama.kohei@frontier.example.co.jp', NULL, NULL, '2021-04-01', '開発部', '一般', 'アルバイト', '2F-E01'),
    ('EMP97056', '浅井 美穂', 'あさい みほ', 'asai.miho@frontier.example.co.jp', '03-1234-1056', 'ランニング', '2022-04-01', '開発部', '一般', '正社員', '2F-E03'),
    ('EMP97057', '荒井 和也', 'あらい かずや', 'arai.kazuya@frontier.example.co.jp', '03-1234-1057', '料理', '2023-04-01', '開発部', '一般', '正社員', '2F-E04'),
    ('EMP97058', '安藤 真由美', 'あんどう まゆみ', 'ando.mayumi@frontier.example.co.jp', '03-1234-1058', '写真', '2012-04-01', '営業部', '課長', '正社員', '2F-F01'),
    ('EMP97059', '飯田 葵', 'いいだ あおい', 'iida.aoi@frontier.example.co.jp', '03-1234-1059', '読書', '2020-04-01', '営業部', '主任', '正社員', '2F-F02'),
    ('EMP97060', '池田 陽介', 'いけだ ようすけ', 'ikeda.yosuke@frontier.example.co.jp', NULL, '登山', '2020-07-01', '営業部', '一般', '派遣社員', '2F-F03'),
    ('EMP97061', '石井 恵', 'いしい めぐみ', 'ishii.megumi@frontier.example.co.jp', '03-1234-1061', 'カフェ巡り', '2021-04-01', '営業部', '一般', '正社員', '2F-F04'),
    ('EMP97062', '石川 悠斗', 'いしかわ ゆうと', 'ishikawa.yuto@frontier.example.co.jp', '03-1234-1062', '釣り', '2017-04-01', '営業部', '主任', '正社員', '2F-F05'),
    ('EMP97063', '市川 駿', 'いちかわ しゅん', 'ichikawa.shun@frontier.example.co.jp', '03-1234-1063', 'ピアノ', '2023-01-01', '営業部', '一般', '正社員', '2F-F07'),
    ('EMP97064', '井上 結衣', 'いのうえ ゆい', 'inoue.yui@frontier.example.co.jp', '03-1234-1064', 'サッカー観戦', '2024-04-01', '営業部', '一般', '正社員', '2F-F08'),
    ('EMP97065', '今井 直樹', 'いまい なおき', 'imai.naoki@frontier.example.co.jp', NULL, 'ガーデニング', '2025-04-01', '営業部', '一般', '契約社員', '2F-G01'),
    ('EMP97066', '上田 千尋', 'うえだ ちひろ', 'ueda.chihiro@frontier.example.co.jp', '03-1234-1066', '旅行', '2020-04-01', '営業部', '一般', '正社員', '2F-G03'),
    ('EMP97067', '内田 浩二', 'うちだ こうじ', 'uchida.koji@frontier.example.co.jp', '03-1234-1067', 'ボードゲーム', '2021-04-01', '営業部', '一般', '派遣社員', '2F-G04'),
    ('EMP97068', '遠藤 大樹', 'えんどう だいき', 'endo.daiki@frontier.example.co.jp', '03-1234-1068', NULL, '2017-04-01', '営業部', '主任', '正社員', '2F-G05'),
    ('EMP97069', '大塚 沙織', 'おおつか さおり', 'otsuka.saori@frontier.example.co.jp', '03-1234-1069', NULL, '2023-07-01', '営業部', '一般', 'アルバイト', '2F-G06'),
    ('EMP97070', '大野 拓也', 'おおの たくや', 'ono.takuya@frontier.example.co.jp', NULL, 'ランニング', '2024-04-01', '営業部', '一般', '正社員', '2F-G07'),
    ('EMP97071', '岡田 菜々子', 'おかだ ななこ', 'okada.nanako@frontier.example.co.jp', '03-1234-1071', '料理', '2013-04-01', '開発部', '課長', '正社員', '1F-A01'),
    ('EMP97072', '小川 智子', 'おがわ ともこ', 'ogawa.tomoko@frontier.example.co.jp', '03-1234-1072', '写真', '2015-01-01', '開発部', '主任', '正社員', '1F-A02'),
    ('EMP97073', '奥村 雅人', 'おくむら まさと', 'okumura.masato@frontier.example.co.jp', '03-1234-1073', '読書', '2021-04-01', '開発部', '一般', '正社員', '1F-A03'),
    ('EMP97074', '片山 楓', 'かたやま かえで', 'katayama.kaede@frontier.example.co.jp', '03-1234-1074', '登山', '2017-04-01', '開発部', '主任', '正社員', '1F-A05'),
    ('EMP97075', '加藤 亮', 'かとう りょう', 'kato.ryo@frontier.example.co.jp', NULL, 'カフェ巡り', '2023-04-01', '開発部', '一般', '正社員', '1F-A06'),
    ('EMP97076', '金子 早紀', 'かねこ さき', 'kaneko.saki@frontier.example.co.jp', '03-1234-1076', '釣り', '2024-04-01', '開発部', '一般', 'アルバイト', '1F-A07'),
    ('EMP97077', '川口 理恵', 'かわぐち りえ', 'kawaguchi.rie@frontier.example.co.jp', '03-1234-1077', 'ピアノ', '2025-04-01', '開発部', '一般', '正社員', '1F-A08'),
    ('EMP97078', '菊地 康平', 'きくち こうへい', 'kikuchi.kohei@frontier.example.co.jp', '03-1234-1078', 'サッカー観戦', '2020-07-01', '開発部', '一般', '正社員', '1F-B01'),
    ('EMP97079', '木村 美穂', 'きむら みほ', 'kimura.miho@frontier.example.co.jp', '03-1234-1079', 'ガーデニング', '2016-04-01', '開発部', '主任', '正社員', '1F-B02'),
    ('EMP97080', '久保 和也', 'くぼ かずや', 'kubo.kazuya@frontier.example.co.jp', NULL, '旅行', '2022-04-01', '開発部', '一般', '正社員', '1F-B03'),
    ('EMP97081', '黒田 真由美', 'くろだ まゆみ', 'kuroda.mayumi@frontier.example.co.jp', '03-1234-1081', 'ボードゲーム', '2023-01-01', '開発部', '一般', '派遣社員', '1F-B04'),
    ('EMP97082', '近藤 葵', 'こんどう あおい', 'kondo.aoi@frontier.example.co.jp', '03-1234-1082', NULL, '2019-04-01', '開発部', '主任', '正社員', '1F-B05'),
    ('EMP97083', '坂本 陽介', 'さかもと ようすけ', 'sakamoto.yosuke@frontier.example.co.jp', '03-1234-1083', NULL, '2025-04-01', '開発部', '一般', 'アルバイト', '1F-B08'),
    ('EMP97084', '桜井 恵', 'さくらい めぐみ', 'sakurai.megumi@frontier.example.co.jp', '03-1234-1084', 'ランニング', '2008-04-01', '総務部', '課長', '正社員', '1F-C04'),
    ('EMP97085', '佐野 悠斗', 'さの ゆうと', 'sano.yuto@frontier.example.co.jp', NULL, '料理', '2021-04-01', '開発部', '一般', '正社員', '1F-D01'),
    ('EMP97086', '島田 駿', 'しまだ しゅん', 'shimada.shun@frontier.example.co.jp', '03-1234-1086', '写真', '2017-04-01', '開発部', '主任', '正社員', '1F-D02'),
    ('EMP97087', '清水 結衣', 'しみず ゆい', 'shimizu.yui@frontier.example.co.jp', '03-1234-1087', '読書', '2023-07-01', '開発部', '一般', '正社員', '1F-D04'),
    ('EMP97088', '杉山 直樹', 'すぎやま なおき', 'sugiyama.naoki@frontier.example.co.jp', '03-1234-1088', '登山', '2019-04-01', '開発部', '主任', '正社員', '1F-D05'),
    ('EMP97089', '関 千尋', 'せき ちひろ', 'seki.chihiro@frontier.example.co.jp', '03-1234-1089', 'カフェ巡り', '2025-04-01', '開発部', '一般', '正社員', '1F-D06'),
    ('EMP97090', '高木 浩二', 'たかぎ こうじ', 'takagi.koji@frontier.example.co.jp', NULL, '釣り', '2020-01-01', '総務部', '一般', 'アルバイト', '1F-E01'),
    ('EMP97091', '竹内 大樹', 'たけうち だいき', 'takeuchi.daiki@frontier.example.co.jp', '03-1234-1091', 'ピアノ', '2016-04-01', '総務部', '主任', '正社員', '1F-E02'),
    ('EMP97092', '千葉 沙織', 'ちば さおり', 'chiba.saori@frontier.example.co.jp', '03-1234-1092', 'サッカー観戦', '2022-04-01', '総務部', '一般', '正社員', '1F-E03'),
    ('EMP97093', '土屋 拓也', 'つちや たくや', 'tsuchiya.takuya@frontier.example.co.jp', '03-1234-1093', 'ガーデニング', '2023-04-01', '開発部', '一般', '契約社員', '1F-F01'),
    ('EMP97094', '中島 菜々子', 'なかじま ななこ', 'nakajima.nanako@frontier.example.co.jp', '03-1234-1094', '旅行', '2019-04-01', '開発部', '主任', '正社員', '1F-F02'),
    ('EMP97095', '西田 智子', 'にしだ ともこ', 'nishida.tomoko@frontier.example.co.jp', NULL, 'ボードゲーム', '2025-04-01', '開発部', '一般', '派遣社員', '1F-F03'),
    ('EMP97096', '野口 雅人', 'のぐち まさと', 'noguchi.masato@frontier.example.co.jp', '03-1234-1096', NULL, '2020-07-01', '開発部', '一般', '正社員', '1F-F04'),
    ('EMP97097', '長谷川 楓', 'はせがわ かえで', 'hasegawa.kaede@frontier.example.co.jp', '03-1234-1097', NULL, '2021-04-01', '開発部', '一般', 'アルバイト', '1F-F06'),
    ('EMP97098', '原田 亮', 'はらだ りょう', 'harada.ryo@frontier.example.co.jp', '03-1234-1098', 'ランニング', '2022-04-01', '開発部', '一般', '正社員', '1F-F07'),
    ('EMP97099', '平野 早紀', 'ひらの さき', 'hirano.saki@frontier.example.co.jp', '03-1234-1099', '料理', '2023-01-01', '開発部', '一般', '正社員', '1F-F08'),
    ('EMP97100', '福田 理恵', 'ふくだ りえ', 'fukuda.rie@frontier.example.co.jp', NULL, '写真', '2012-04-01', '営業部', '課長', '正社員', '1F-G02'),
    ('EMP97101', '藤井 康平', 'ふじい こうへい', 'fujii.kohei@frontier.example.co.jp', '03-1234-1101', '読書', '2025-04-01', '営業部', '一般', '正社員', '1F-G03'),
    ('EMP97102', '星野 美穂', 'ほしの みほ', 'hoshino.miho@frontier.example.co.jp', '03-1234-1102', '登山', '2020-04-01', '営業部', '一般', '派遣社員', '1F-G04'),
    ('EMP97103', '前田 和也', 'まえだ かずや', 'maeda.kazuya@frontier.example.co.jp', '03-1234-1103', 'カフェ巡り', '2016-04-01', '営業部', '主任', '正社員', '1F-G05'),
    ('EMP97104', '松本 真由美', 'まつもと まゆみ', 'matsumoto.mayumi@frontier.example.co.jp', '03-1234-1104', '釣り', '2022-04-01', '営業部', '一般', 'アルバイト', '1F-G06'),
    ('EMP97105', '三浦 葵', 'みうら あおい', 'miura.aoi@frontier.example.co.jp', NULL, 'ピアノ', '2023-07-01', '営業部', '一般', '正社員', '1F-G08')
) AS v(code, name, kana, email, tel, hobby, hire_date, department, position, employment_type, seat_number)
JOIN departments      d  ON d.department_name       = v.department
JOIN positions        p  ON p.position_name         = v.position
JOIN employment_types et ON et.employment_type_name = v.employment_type
JOIN seats            s  ON s.seat_number           = v.seat_number
ORDER BY v.code
ON CONFLICT DO NOTHING;
