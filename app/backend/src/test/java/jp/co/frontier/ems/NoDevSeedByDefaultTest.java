package jp.co.frontier.ems;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jp.co.frontier.ems.support.TestcontainersConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

/**
 * プロファイルを指定しない環境（公開環境）に、開発用アカウントが入らないこと。
 *
 * <p>開発用アカウントはパスワードがリポジトリで公開されていて、ADMIN も含む。
 * 公開環境に入ると、誰でも管理者としてログインできてしまう。
 *
 * <p>{@code ApiTestBase} は dev プロファイルで動くので、継承しないこと。
 */
// 手元で SPRING_PROFILES_ACTIVE=dev を設定していても、指定なしの状態で確かめる
@SpringBootTest(properties = "spring.profiles.active=")
@AutoConfigureMockMvc
@Import(TestcontainersConfig.class)
class NoDevSeedByDefaultTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("社員は1人も作られない")
    void 社員は空() {
        assertThat(count("employees")).isZero();
    }

    @Test
    @DisplayName("マスタと座席は作られる")
    void マスタはある() {
        assertThat(count("departments")).isEqualTo(5);
        assertThat(count("positions")).isEqualTo(5);
        assertThat(count("seats")).isPositive();
    }

    @Test
    @DisplayName("公開されているADMINのメールとパスワードではログインできない")
    void 開発用アカウントでログインできない() throws Exception {
        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"yamamoto@frontier.example.co.jp","password":"Password1!"}
                                """))
                .andExpect(status().isUnauthorized());
    }

    private Integer count(String table) {
        return jdbc.queryForObject("SELECT count(*) FROM " + table, Integer.class);
    }
}
