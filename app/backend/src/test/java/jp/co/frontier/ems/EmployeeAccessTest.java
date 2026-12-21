package jp.co.frontier.ems;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jp.co.frontier.ems.support.ApiTestBase;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

/**
 * 社員情報の閲覧制御とエラー形式のテスト。
 *
 * <p>機密項目の出し分けは漏れると個人情報が露出するため、
 * 閲覧者の4パターンすべてを確認する。
 */
class EmployeeAccessTest extends ApiTestBase {

    private static final String ADMIN_EMAIL = "yamamoto@frontier.example.co.jp";
    private static final String 一般社員のメール = "watanabe@frontier.example.co.jp";
    private static final String 一般社員の社員番号 = "EMP00006";

    /** 他人（伊藤 大輔・開発部長） */
    private static final String 他人の社員番号 = "EMP00005";
    private static final String 他人のメール = "ito@frontier.example.co.jp";

    @Nested
    @DisplayName("機密項目（email / tel）の出し分け")
    class 機密項目 {

        @Test
        @DisplayName("未認証では他人のemail/telがキーごと省略される")
        void 未認証() throws Exception {
            mockMvc.perform(get(詳細(他人の社員番号)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.name").value("伊藤 大輔"))
                    .andExpect(jsonPath("$.data.email").doesNotExist())
                    .andExpect(jsonPath("$.data.tel").doesNotExist());
        }

        @Test
        @DisplayName("一般社員が他人を見てもemail/telは省略される")
        void 一般社員が他人を見る() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get(詳細(他人の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.email").doesNotExist())
                    .andExpect(jsonPath("$.data.tel").doesNotExist());
        }

        @Test
        @DisplayName("ADMINは他人のemail/telを閲覧できる")
        void ADMINが他人を見る() throws Exception {
            String token = loginAndGetAccessToken(ADMIN_EMAIL);

            mockMvc.perform(get(詳細(他人の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.email").value(他人のメール))
                    .andExpect(jsonPath("$.data.tel").exists());
        }

        @Test
        @DisplayName("本人は自分のemail/telを閲覧できる")
        void 本人が自分を見る() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get(詳細(一般社員の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.email").value(一般社員のメール));
        }

        @Test
        @DisplayName("GET /me には必ずemail/telが含まれる")
        void me() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get("/v1/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.email").value(一般社員のメール))
                    .andExpect(jsonPath("$.data.tel").exists());
        }
    }

    /**
     * role は本人が自分を見るときだけ返す。
     *
     * <p>クライアントが再読み込み後に自分の権限を判定できるようにするため
     * {@code GET /me} に含めている。一方で他人の権限を知る必要はどこにも
     * 無いので、ADMIN にも他人の role は返さない。
     */
    @Nested
    @DisplayName("role の出し分け")
    class roleの出し分け {

        @Test
        @DisplayName("GET /me には role が含まれる")
        void meにはroleがある() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get("/v1/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.role").value("EMPLOYEE"));
        }

        @Test
        @DisplayName("ADMINの GET /me では role が ADMIN になる")
        void ADMINのme() throws Exception {
            String token = loginAndGetAccessToken(ADMIN_EMAIL);

            mockMvc.perform(get("/v1/me").header("Authorization", "Bearer " + token))
                    .andExpect(jsonPath("$.data.role").value("ADMIN"));
        }

        @Test
        @DisplayName("自分自身を社員詳細で見ても role が含まれる")
        void 自分自身の詳細() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get(詳細(一般社員の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(jsonPath("$.data.role").value("EMPLOYEE"));
        }

        /** ADMIN であっても他人の role は返さない。 */
        @Test
        @DisplayName("ADMINが他人を見ても role はキーごと省略される")
        void ADMINは他人のroleを見られない() throws Exception {
            String token = loginAndGetAccessToken(ADMIN_EMAIL);

            mockMvc.perform(get(詳細(他人の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    // email は見えるが role は見えない
                    .andExpect(jsonPath("$.data.email").exists())
                    .andExpect(jsonPath("$.data.role").doesNotExist());
        }

        @Test
        @DisplayName("一般社員が他人を見ても role は省略される")
        void 一般社員は他人のroleを見られない() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get(詳細(他人の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(jsonPath("$.data.role").doesNotExist());
        }

        @Test
        @DisplayName("未認証では role は省略される")
        void 未認証() throws Exception {
            mockMvc.perform(get(詳細(他人の社員番号)))
                    .andExpect(jsonPath("$.data.role").doesNotExist());
        }
    }

    @Nested
    @DisplayName("退職者の閲覧")
    class 退職者 {

        /** 退職者（田中 隆・status=0） */
        private static final String 退職者の社員番号 = "EMP00010";

        /** 403ではなく404。退職者の社員IDを総当たりで特定できないようにするため。 */
        @Test
        @DisplayName("一般社員には404（存在自体を伏せる）")
        void 一般社員() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(get(詳細(退職者の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.error.code").value("NOT_FOUND"));
        }

        @Test
        @DisplayName("未認証にも404")
        void 未認証() throws Exception {
            mockMvc.perform(get(詳細(退職者の社員番号)))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("ADMINは閲覧でき、statusは0で返る")
        void ADMIN() throws Exception {
            String token = loginAndGetAccessToken(ADMIN_EMAIL);

            mockMvc.perform(get(詳細(退職者の社員番号)).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.name").value("田中 隆"))
                    .andExpect(jsonPath("$.data.status").value(0))
                    // 退職時に座席を空けている。
                    // 機密項目以外は値が null でもキーを残す設計なので、
                    // キーの不在ではなく null であることを確認する
                    .andExpect(jsonPath("$.data.seat").value(Matchers.nullValue()));
        }
    }

    /**
     * 顔写真は前期スコープでは実装しない（DB設計書 決定事項7）。
     *
     * <p>設計書が「{@code image_url} は常に null」「アップロードAPIは未実装」と
     * 書いているので、実装がそれと一致していることを固定する。
     * 誰かが部分的に作り始めたら、ここが落ちて気づける。
     */
    @Nested
    @DisplayName("顔写真（前期未実装）")
    class 顔写真 {

        @Test
        @DisplayName("image_url は常に null で、キー自体は存在する")
        void image_urlはnull() throws Exception {
            mockMvc.perform(get(詳細(他人の社員番号)))
                    .andExpect(status().isOk())
                    // 画面側がイニシャル表示にフォールバックできるよう、キーは残す
                    .andExpect(jsonPath("$.data.image_url").value(Matchers.nullValue()));
        }

        @Test
        @DisplayName("アップロードAPI（API 5.2）は存在しない")
        void アップロードは未実装() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/v1/me/image")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isNotFound());
        }

        @Test
        @DisplayName("削除API（API 5.3）は存在しない")
        void 削除は未実装() throws Exception {
            String token = loginAndGetAccessToken(一般社員のメール);

            mockMvc.perform(delete("/v1/me/image").header("Authorization", "Bearer " + token))
                    .andExpect(status().isNotFound());
        }
    }

    @Nested
    @DisplayName("レスポンス構造")
    class レスポンス構造 {

        @Test
        @DisplayName("区分値は数値で返る（statusとproficiency）")
        void 区分値は数値() throws Exception {
            mockMvc.perform(get(詳細(他人の社員番号)))
                    .andExpect(jsonPath("$.data.status").value(1))
                    .andExpect(jsonPath("$.data.skills[0].proficiency")
                            .value(Matchers.isA(Integer.class)));
        }

        @Test
        @DisplayName("座席には拠点名とフロア名が含まれる")
        void 座席の入れ子() throws Exception {
            mockMvc.perform(get(詳細(他人の社員番号)))
                    .andExpect(jsonPath("$.data.seat.seat_number").value("2F-B01"))
                    .andExpect(jsonPath("$.data.seat.floor.floor_name").value("2階"))
                    .andExpect(jsonPath("$.data.seat.site.site_name").value("本社"));
        }

        @Test
        @DisplayName("未着席の社員はseatがnullで200")
        void 未着席() throws Exception {
            // 財前 修（EMP00008）はシードで座席未割当
            mockMvc.perform(get(詳細("EMP00008")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.seat").value(Matchers.nullValue()))
                    // キー自体は存在する（省略されるのは email / tel のみ）
                    .andExpect(jsonPath("$.data.department").exists());
        }

        @Test
        @DisplayName("一覧は data で包まれる")
        void dataで包まれる() throws Exception {
            mockMvc.perform(get("/v1/departments"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray())
                    .andExpect(jsonPath("$.data[0].department_name").exists());
        }
    }

    /**
     * エラー形式のテスト。
     *
     * <p>ここは実装中に2回壊した箇所（存在しないURLと許可されないメソッドが
     * 500で返っていた）なので、回帰しないよう固定する。
     */
    @Nested
    @DisplayName("エラー形式")
    class エラー形式 {

        @Test
        @DisplayName("存在しないURLは404 NOT_FOUND（500にならない）")
        void 存在しないURL() throws Exception {
            mockMvc.perform(get("/v1/nonexistent"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.error.code").value("NOT_FOUND"));
        }

        @Test
        @DisplayName("許可されないメソッドは405（500にならない）")
        void 許可されないメソッド() throws Exception {
            mockMvc.perform(delete("/v1/departments"))
                    .andExpect(status().isMethodNotAllowed())
                    .andExpect(jsonPath("$.error.code").value("METHOD_NOT_ALLOWED"));
        }

        @Test
        @DisplayName("存在しない社員IDは404")
        void 存在しない社員ID() throws Exception {
            mockMvc.perform(get("/v1/employees/999999"))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.error.code").value("NOT_FOUND"));
        }

        @Test
        @DisplayName("エラーは常に error.code / error.message の形で返る")
        void エラーの形() throws Exception {
            mockMvc.perform(get("/v1/me"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.error.code").exists())
                    .andExpect(jsonPath("$.error.message").exists())
                    // VALIDATION_ERROR 以外では details を省略する
                    .andExpect(jsonPath("$.error.details").doesNotExist());
        }
    }

    private String 詳細(String employeeCode) {
        return "/v1/employees/" + employee(employeeCode).getEmployeeId();
    }
}
