package jp.co.frontier.ems;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Set;
import java.util.TreeSet;
import jp.co.frontier.ems.support.ApiTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/**
 * 認証が必要な範囲のテスト。
 *
 * <p>エンドポイントを手で並べず、アプリに登録されているものをすべて調べる。
 * 後から追加したエンドポイントが、気づかないうちに公開されるのを防ぐため。
 */
class AuthRequiredTest extends ApiTestBase {

    /** 認証不要の3本（API設計仕様書 1章） */
    private static final Set<String> 認証不要 = Set.of(
            "POST /v1/auth/login", "POST /v1/auth/refresh", "POST /v1/accounts");

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping mapping;

    @Test
    @DisplayName("認証不要の3本以外は、すべて未認証で401になる")
    void 三本以外は401() throws Exception {
        Set<String> endpoints = 登録済みエンドポイント();
        // 一覧を取り違えて「0件すべて合格」にならないよう、先に中身を確かめる
        assertThat(endpoints).containsAll(認証不要)
                .contains("GET /v1/employees", "GET /v1/employees/{employee_id}");

        Set<String> 未認証で通るもの = new TreeSet<>();
        for (String endpoint : endpoints) {
            String[] parts = endpoint.split(" ");
            String path = parts[1].replaceAll("\\{[^}]+}", "1");
            int status = mockMvc.perform(request(HttpMethod.valueOf(parts[0]), path)
                            .contentType(MediaType.APPLICATION_JSON).content("{}"))
                    .andReturn().getResponse().getStatus();
            // 3本も空の入力では失敗するが、401以外（入力エラー）なら認証は通っている
            if (status != 401) {
                未認証で通るもの.add(endpoint);
            }
        }
        assertThat(未認証で通るもの).containsExactlyInAnyOrderElementsOf(認証不要);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/", "/v1/nonexistent", "/v1/employees/", "/error"})
    @DisplayName("登録されていないURLも未認証では401（有無を教えない）")
    void 未登録のURL(String path) throws Exception {
        mockMvc.perform(get(path))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/backend-screens.html", "/backend-console.html"})
    @DisplayName("開発用の確認ページは、中でログインするため開くだけならできる")
    void 確認ページ(String path) throws Exception {
        mockMvc.perform(get(path)).andExpect(status().isOk());
        mockMvc.perform(post(path)).andExpect(status().isUnauthorized());
    }

    private Set<String> 登録済みエンドポイント() {
        Set<String> endpoints = new TreeSet<>();
        mapping.getHandlerMethods().keySet().forEach(info ->
                info.getPatternValues().stream()
                        .filter(pattern -> pattern.startsWith("/v1"))
                        .forEach(pattern -> info.getMethodsCondition().getMethods()
                                .forEach(method -> endpoints.add(method + " " + pattern))));
        return endpoints;
    }
}
