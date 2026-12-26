package jp.co.frontier.ems.config;

import jakarta.servlet.DispatcherType;
import jp.co.frontier.ems.common.ApiPaths;
import jp.co.frontier.ems.security.RestAuthenticationEntryPoint;
import jp.co.frontier.ems.security.TokenAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Spring Security の設定。
 *
 * <p><b>既定でトークン必須。</b> 認証なしで通すのは、仕様書（API設計仕様書 1章）が決めた
 * {@code login} / {@code refresh} / {@code accounts} の3本だけ。
 * エンドポイントを足したときに書き忘れても公開されないよう、{@code anyRequest()} は
 * {@code authenticated()} にしている。3本以外が401になることは
 * {@code AuthRequiredTest} が全エンドポイントについて確認する。
 *
 * <p><b>ADMIN 限定の操作はここに書かない。</b> {@code @EnableMethodSecurity} を
 * 有効にしているので、サービスやコントローラのメソッドに
 * {@code @PreAuthorize("hasRole('ADMIN')")} を付けて表現する。
 * API 7章が「参照は全社員・書込はADMIN」という構造のため、パスで並べると
 * マスタ9種×3メソッドで条件が30行近くになり、かつ条件が実装から離れて
 * 見落としやすくなる。権限は処理のすぐ隣に書く方針とした。
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final TokenAuthFilter tokenAuthFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // トークン認証にするためCSRFトークンは使わない（Cookieセッションを使わないため）
                .csrf(csrf -> csrf.disable())
                // ブラウザのBasic認証ダイアログやログイン画面は使わない。
                // 認証は POST /v1/auth/login がJSONで受け取る
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())
                // サーバ側にセッションを持たない。認証状態は auth_tokens テーブルで管理する
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // 未認証時の401を共通のエラー形式で返す
                .exceptionHandling(ex -> ex.authenticationEntryPoint(authenticationEntryPoint))
                .authorizeHttpRequests(auth -> auth
                        // 認証不要（ログイン前に叩く必要がある）
                        .requestMatchers(HttpMethod.POST,
                                ApiPaths.V1 + "/auth/login",
                                ApiPaths.V1 + "/auth/refresh",
                                ApiPaths.V1 + "/accounts").permitAll()
                        // 開発用の確認ページ（HTMLのみ）。この画面の中でログインするため、
                        // 開くだけなら認証を求めない。公開前にファイルごと削除する（README参照）
                        .requestMatchers(HttpMethod.GET,
                                "/backend-screens.html",
                                "/backend-console.html").permitAll()
                        // エラー画面への内部転送まで弾くと、本来のステータスが401に化ける
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .anyRequest().authenticated())
                // 認可の判定より前にトークンを検証する必要があるため、
                // 標準のユーザー名/パスワード認証フィルタの手前に差し込む
                .addFilterBefore(tokenAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * パスワードのハッシュ化。
     *
     * <p>BCrypt の既定強度（cost 10）。開発用シードデータ
     * （V3__dev_employees.sql）のハッシュも同じ強度で生成している。
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
