-- ============================================================================
-- 座席の並びを、オフィスのフロア図（img/フロア図.png）に合わせる
--
-- 1フロア46席。机を向かい合わせにした島が7つある。
--
--        [ A 8席 ]   [ B 8席 ]
--     [C 4席]   [ D 6席 ]   [E 4席]
--        [ F 8席 ]   [ G 8席 ]
--
-- 番号は島ごとに、奥の列の左から右、手前の列の左から右の順に付ける。
-- 既存の座席は番号を変えずに位置だけ動かすので、社員の割り当ては変わらない。
--
-- 対象は、すでに座席を登録しているフロアだけ（本社2階・3階、技術センター1階）。
--
-- 座標はフロア図の px そのものではない。島の間の通路を図より詰めて、
-- 画面で氏名が読める大きさを保っている。
-- ============================================================================

INSERT INTO seats (floor_id, seat_number, position_x, position_y)
SELECT
    f.floor_id,
    f.floor_number || 'F-' || island.name
        || lpad((r.row_no * island.cols + c.col_no + 1)::text, 2, '0'),
    island.left_x + c.col_no * 84,
    island.top_y  + r.row_no * 58
FROM (VALUES
    ('本社',         2),
    ('本社',         3),
    ('技術センター', 1)
) AS target(site_name, floor_number)
JOIN sites  s ON s.site_name = target.site_name
JOIN floors f ON f.site_id = s.site_id AND f.floor_number = target.floor_number
CROSS JOIN (VALUES
    -- 島, 1列の席数, 左端の席のX, 奥の列のY
    ('A', 4, 120,  80),
    ('B', 4, 548,  80),
    ('C', 2, 108, 275),
    ('D', 3, 376, 275),
    ('E', 2, 728, 275),
    ('F', 4, 120, 470),
    ('G', 4, 548, 470)
) AS island(name, cols, left_x, top_y)
CROSS JOIN generate_series(0, 1) AS r(row_no)
CROSS JOIN LATERAL generate_series(0, island.cols - 1) AS c(col_no)
ORDER BY f.floor_id, island.name, r.row_no, c.col_no
ON CONFLICT (floor_id, seat_number) DO UPDATE
SET position_x = EXCLUDED.position_x,
    position_y = EXCLUDED.position_y,
    updated_at = now();
