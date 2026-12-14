
"use client";

import { useEffect, useMemo, useState } from "react";

type Employee = {
  id: number;
  name: string;
  role: string;
  dept: string;
  floor: string;
  seat: string;
  year: string;
  skills: string[];
  pr: string;
  status: "在席" | "外出中" | "離席中";
};

const rawEmployees = [
  [1,"山田 太郎","シニアエンジニア","開発部","本社 3F","A-14","2017",["Java","AWS","Docker","SQL"],"山岳部所属。休日は登山でリフレッシュ。大規模システムの設計が得意です。","在席"],
  [2,"佐藤 花子","プロジェクトマネージャー","営業部","本社 4F","B-07","2015",["PMP","Python","SQL","Excel"],"料理とランニングが趣味。チームのまとめ役として日々奮闘中！","外出中"],
  [3,"鈴木 一郎","インフラエンジニア","開発部","技術センター 1F","C-03","2019",["AWS","Docker","Linux","Terraform"],"インフラの安定稼働を守るのが使命です。","在席"],
  [4,"田中 めぐみ","UIデザイナー","マーケティング部","本社 3F","A-09","2020",["Figma","React","CSS","Adobe XD"],"音楽とデザインが好き。使いやすいUI設計を追求しています。","在席"],
  [5,"伊藤 健","営業リーダー","営業部","本社 4F","B-12","2014",["営業","Excel","Salesforce"],"お客様との信頼構築を大切にしています。","在席"],
  [6,"小林 さくら","人事担当","人事部","本社 5F","D-01","2018",["採用","労務","Excel"],"社員のキャリア支援に力を入れています。","離席中"],
  [7,"中村 浩二","Webエンジニア","開発部","技術センター 2F","C-11","2021",["React","Node.js","TypeScript"],"フロントエンドからバックエンドまで幅広く対応します。","在席"],
  [8,"高橋 美咲","経営企画担当","経営企画室","本社 5F","D-05","2016",["Excel","SQL","財務分析"],"データから経営の意思決定をサポートします。","外出中"],
  [9,"渡辺 剛","シニアエンジニア","開発部","本社 3F","A-18","2013",["Java","Spring Boot","Oracle"],"技術力でビジネスの課題を解決するのが好きです。","在席"],
  [10,"松本 えり","マーケター","マーケティング部","本社 4F","B-04","2022",["SEO","Google Ads","Analytics"],"データを活用したマーケティングに取り組んでいます。","在席"],
  [11,"加藤 龍一","総務リーダー","総務部","本社 5F","D-08","2010",["施設管理","法務","Excel"],"縁の下の力持ちとして会社を支えます。","在席"],
  [12,"井上 さやか","フロントエンドエンジニア","開発部","技術センター 1F","C-07","2020",["Vue.js","TypeScript","CSS","Figma"],"使いやすいUI作りに情熱を燃やしています。","在席"],
  [13,"吉田 直樹","バックエンドエンジニア","開発部","技術センター 2F","C-14","2018",["Java","Spring Boot","SQL"],"保守しやすく安定したシステムづくりを心がけています。","在席"],
  [14,"山口 葵","クラウドエンジニア","開発部","技術センター 1F","C-16","2021",["AWS","Linux","Docker"],"クラウド環境の構築と自動化が得意です。","外出中"],
  [15,"斎藤 拓海","営業担当","営業部","本社 4F","B-15","2022",["営業","Excel","Salesforce"],"相手の立場に立った提案を大切にしています。","在席"],
  [16,"松井 玲奈","採用担当","人事部","本社 5F","D-03","2019",["採用","労務","Excel"],"一人ひとりが力を発揮できる環境づくりを目指しています。","在席"],
  [17,"池田 翔","ネットワークエンジニア","開発部","技術センター 2F","C-19","2016",["Linux","ネットワーク","AWS"],"ネットワークの設計とトラブル対応を担当しています。","離席中"],
  [18,"阿部 美月","Webデザイナー","マーケティング部","本社 3F","A-21","2023",["Figma","CSS","Adobe XD"],"伝わりやすく心地よいデザインを追求しています。","在席"],
  [19,"森 大輔","データアナリスト","経営企画室","本社 5F","D-11","2017",["SQL","Python","Excel"],"データを整理し、意思決定に役立つ形で届けます。","在席"],
  [20,"石川 千尋","総務担当","総務部","本社 5F","D-13","2020",["施設管理","Excel","法務"],"社員が働きやすい職場環境を整えています。","外出中"],
  [21,"前田 悠人","QAエンジニア","開発部","技術センター 2F","C-22","2022",["テスト","SQL","Python"],"品質を高めるためのテスト設計に取り組んでいます。","在席"],
  [22,"藤田 莉子","マーケティング担当","マーケティング部","本社 4F","B-19","2021",["SEO","Analytics","Google Ads"],"ユーザーの声をもとに情報発信を改善しています。","在席"],
  [23,"岡本 健太","社内SE","開発部","本社 3F","A-24","2015",["Windows","Linux","ネットワーク"],"社内システムの安定運用と問い合わせ対応をしています。","離席中"],
  [24,"長谷川 愛","経理担当","経営企画室","本社 5F","D-16","2018",["Excel","財務分析","SQL"],"数字を正確に管理し、事業運営を支えています。","在席"],
  [25,"後藤 陸","アプリエンジニア","開発部","技術センター 1F","C-25","2023",["TypeScript","React","Node.js"],"日々学びながら、便利な機能の開発に挑戦しています。","在席"],
  [26,"近藤 由佳","営業アシスタント","営業部","本社 4F","B-22","2020",["Excel","Salesforce","資料作成"],"チームがスムーズに動けるよう先回りしてサポートします。","外出中"],
  [27,"石井 颯太","セキュリティエンジニア","開発部","技術センター 2F","C-28","2019",["Linux","AWS","セキュリティ"],"安全にサービスを利用できる環境づくりを担当しています。","在席"],
  [28,"清水 ひかり","広報担当","マーケティング部","本社 3F","A-27","2024",["SNS運用","SEO","Analytics"],"社内外に会社の魅力をわかりやすく発信しています。","在席"],
  [29,"福田 誠","プロジェクトリーダー","開発部","本社 3F","A-30","2012",["Java","AWS","PMP"],"チームで相談しながら着実にプロジェクトを進めます。","在席"],
  [30,"村上 奈々","人事企画担当","人事部","本社 5F","D-19","2022",["採用","Excel","労務"],"社員の成長につながる制度づくりに取り組んでいます。","在席"],
] as const;

const employees: Employee[] = rawEmployees.map((e) => ({
  id: e[0],
  name: e[1],
  role: e[2],
  dept: e[3],
  floor: e[4],
  seat: e[5],
  year: e[6],
  skills: [...e[7]],
  pr: e[8],
  status: e[9],
}));

const departments = [
  "すべての部署",
  "開発部",
  "営業部",
  "人事部",
  "総務部",
  "マーケティング部",
  "経営企画室",
];

const colors = ["#2A5FA0", "#C24E1A", "#1B6B45", "#7B4CA0", "#1E7DA0", "#8A3A3A"];

const departmentColors: Record<string, string> = {
  開発部: "#2A5FA0",
  営業部: "#C24E1A",
  人事部: "#1B6B45",
  総務部: "#7A5800",
  マーケティング部: "#7B4CA0",
  経営企画室: "#54504A",
};

function avatarColor(name: string) {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return colors[sum % colors.length];
}

function initials(name: string) {
  return name.replace(/\s/g, "").slice(0, 2);
}

function statusColor(status: Employee["status"]) {
  if (status === "在席") return "bg-[#34C06B]";
  if (status === "外出中") return "bg-[#E07040]";
  return "bg-[#C8C4BC]";
}

function StatusDot({ status }: { status: Employee["status"] }) {
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${statusColor(status)}`} />;
}

const navItems = [
  { id: "search", label: "社員検索", icon: "👥" },
  { id: "floor", label: "フロアマップ", icon: "🗺️" },
  { id: "thanks", label: "サンクス", icon: "💌" },
  { id: "profile", label: "マイページ", icon: "👤" },
  { id: "requests", label: "申請", icon: "📋" },
  { id: "admin", label: "管理", icon: "⚙️" },
];

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [department, setDepartment] = useState("すべての部署");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState("全社員");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedSeatEmployee, setSelectedSeatEmployee] = useState<Employee | null>(null);
  const [page, setPage] = useState("search");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [floorSite, setFloorSite] = useState("本社");
  const [floorLevel, setFloorLevel] = useState("3F");

  const ITEMS_PER_PAGE = 10;

  const skillOptions = [
    "Java", "Python", "React", "AWS", "PMP", "応用情報", "SQL", "Docker",
  ];

  const floorName = `${floorSite} ${floorLevel}`;

  const floorEmployees = useMemo(
    () => employees.filter((employee) => employee.floor === floorName),
    [floorName]
  );

  const filteredEmployees = useMemo(() => {
    const query = keyword.trim().toLowerCase();

    return employees.filter((employee) => {
      const matchesKeyword =
        !query ||
        [
          employee.name,
          employee.role,
          employee.dept,
          employee.floor,
          employee.seat,
          ...employee.skills,
        ].join(" ").toLowerCase().includes(query);

      const matchesDepartment =
        department === "すべての部署" || employee.dept === department;

      const matchesSkills =
        selectedSkills.length === 0 ||
        selectedSkills.every((skill) => employee.skills.includes(skill));

      const matchesTab =
        activeTab === "全社員" ||
        (activeTab === "本社" && employee.floor.startsWith("本社")) ||
        (activeTab === "技術センター" && employee.floor.startsWith("技術センター")) ||
        (activeTab === "他拠点" &&
          !employee.floor.startsWith("本社") &&
          !employee.floor.startsWith("技術センター"));

      return matchesKeyword && matchesDepartment && matchesSkills && matchesTab;
    });
  }, [keyword, department, selectedSkills, activeTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, department, selectedSkills, activeTab]);

  useEffect(() => {
    setSelectedSeatEmployee(null);
  }, [floorSite, floorLevel]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE));

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function changePage(nextPage: number) {
    const safePage = Math.min(Math.max(nextPage, 1), totalPages);
    setCurrentPage(safePage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleSkill(skill: string) {
    setSelectedSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );
  }

  function resetFilters() {
    setKeyword("");
    setDepartment("すべての部署");
    setSelectedSkills([]);
    setActiveTab("全社員");
  }

  function openPage(pageId: string) {
    setPage(pageId);
    setMobileMenu(false);
    setSelectedEmployee(null);
  }

  function renderSeat(employee: Employee) {
    const isSelected = selectedSeatEmployee?.id === employee.id;

    return (
      <button
        key={employee.id}
        onClick={() => setSelectedSeatEmployee(employee)}
        aria-label={`${employee.name}、座席 ${employee.seat}、${employee.status}`}
        className={`relative min-w-0 rounded-md border bg-white p-2 text-left transition hover:-translate-y-0.5 hover:border-[#1E52A0] hover:shadow-md ${
          isSelected
            ? "border-[#1E52A0] ring-2 ring-[#1E52A0]/20"
            : "border-[#D4CFC5]"
        }`}
      >
        <StatusDot status={employee.status} />
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white"
          style={{ backgroundColor: avatarColor(employee.name) }}
        >
          {initials(employee.name)}
        </span>
        <span className="mt-1 block truncate text-[10px] font-bold">
          {employee.name}
        </span>
        <span className="block truncate text-[9px] text-[#96908A]">
          {employee.seat}
        </span>
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F1EC] text-[#1A1612]">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 flex h-[54px] items-center gap-4 border-b border-white/[0.06] bg-[#16120E] px-4 text-white sm:px-5">
        <button
          className="shrink-0 p-1 text-xl text-white/70 lg:hidden"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="メニューを開く"
        >
          ☰
        </button>

        <button
          onClick={() => openPage("search")}
          className="shrink-0 font-serif text-[19px] tracking-wide text-[#F0EDE8]"
        >
          Frontier<span className="text-[#6FA8F0]">.</span>
        </button>

        <div className="relative hidden w-full max-w-[420px] flex-1 sm:block">
          <span className="pointer-events-none absolute left-[10px] top-1/2 -translate-y-1/2 text-sm opacity-50">
            🔍
          </span>
          <input
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setPage("search");
            }}
            placeholder="社員名・スキル・部署で検索..."
            className="h-[34px] w-full rounded-md border border-white/[0.14] bg-white/[0.09] pl-[34px] pr-3 text-[13px] text-[#F0EDE8] outline-none placeholder:text-white/40 focus:border-white/30 focus:bg-white/[0.14]"
          />
        </div>

        <nav className="ml-auto hidden items-center gap-0.5 xl:flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => openPage(item.id)}
              className={`flex items-center gap-[5px] whitespace-nowrap rounded-md px-3 py-2 text-[12.5px] transition ${
                page === item.id
                  ? "bg-[#6FA8F0]/[0.22] text-white"
                  : "text-white/55 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <button
            onClick={() => openPage("profile")}
            aria-label="通知"
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.13] text-white/70 hover:bg-white/10"
          >
            ♧
            <span className="absolute right-[5px] top-[5px] h-[7px] w-[7px] rounded-full border-2 border-[#16120E] bg-[#E86C3A]" />
          </button>
          <button
            onClick={() => openPage("profile")}
            aria-label="マイページ"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#6FA8F0] to-[#3A6DB0] text-[11px] font-bold text-white"
          >
            鈴
          </button>
        </div>
      </header>

      {/* モバイル・タブレットメニュー */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 xl:hidden"
          onClick={() => setMobileMenu(false)}
        >
          <nav
            className="h-full w-72 bg-[#16120E] p-5 text-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-serif text-xl">
                Frontier<span className="text-[#6FA8F0]">.</span>
              </span>
              <button onClick={() => setMobileMenu(false)}>✕</button>
            </div>

            <div className="mb-5">
              <input
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage("search");
                }}
                placeholder="社員名・スキルで検索..."
                className="w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/50"
              />
            </div>

            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => openPage(item.id)}
                className={`mb-2 block w-full rounded-md p-3 text-left text-sm ${
                  page === item.id ? "bg-[#6FA8F0]/20" : "hover:bg-white/10"
                }`}
              >
                {item.icon}　{item.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      <div className="flex min-h-[calc(100vh-54px)]">
        {/* 社員検索サイドバー */}
        {page === "search" && (
          <aside className="sticky top-[54px] hidden h-[calc(100vh-54px)] w-[250px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-black/10 bg-white p-5 lg:flex">
            <p className="text-[10px] font-bold tracking-[0.15em] text-[#96908A]">
              絞り込み検索
            </p>

            <div>
              <label className="mb-2 block text-xs text-[#54504A]">
                氏名・キーワード
              </label>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="例：山田、AWS..."
                className="w-full rounded-md border border-black/20 bg-[#F4F1EC] px-3 py-2 text-sm outline-none focus:border-[#1E52A0]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-[#54504A]">
                所属部署
              </label>
              <select
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className="w-full rounded-md border border-black/20 bg-[#F4F1EC] px-3 py-2 text-sm outline-none focus:border-[#1E52A0]"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-[#54504A]">
                スキル・資格
              </label>
              <div className="flex flex-wrap gap-2">
                {skillOptions.map((skill) => (
                  <button
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                      selectedSkills.includes(skill)
                        ? "border-[#1E52A0] bg-[#EAF1FB] text-[#1E52A0]"
                        : "border-black/20 bg-white text-[#54504A] hover:border-[#1E52A0]"
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs text-[#54504A]">
                フロア
              </label>
              <select
                defaultValue="すべてのフロア"
                onChange={(event) => {
                  const value = event.target.value;
                  setKeyword(value === "すべてのフロア" ? "" : value);
                }}
                className="w-full rounded-md border border-black/20 bg-[#F4F1EC] px-3 py-2 text-sm outline-none"
              >
                <option>すべてのフロア</option>
                <option>本社 3F</option>
                <option>本社 4F</option>
                <option>本社 5F</option>
                <option>技術センター 1F</option>
                <option>技術センター 2F</option>
              </select>
            </div>

            <button
              onClick={() => setPage("search")}
              className="rounded-md bg-[#1E52A0] py-2.5 text-sm text-white hover:bg-[#153D7A]"
            >
              検索する
            </button>
            <button
              onClick={resetFilters}
              className="rounded-md border border-black/20 py-2 text-sm text-[#96908A] hover:bg-[#F4F1EC]"
            >
              リセット
            </button>
          </aside>
        )}

        {/* メイン画面 */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {page === "search" ? (
            <>
              <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  { number: "812", label: "総社員数", note: "↑ 先月比 +5名" },
                  { number: "23", label: "部署数", note: "" },
                  { number: "5", label: "拠点数", note: "" },
                  { number: "147", label: "今月のサンクス", note: "今週 +32" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-black/[0.08] bg-white p-4 shadow-sm"
                  >
                    <p className="font-mono text-2xl font-medium">{stat.number}</p>
                    <p className="mt-1 text-[11px] tracking-wide text-[#96908A]">
                      {stat.label}
                    </p>
                    {stat.note && (
                      <p className="mt-1 text-[11px] text-[#176640]">{stat.note}</p>
                    )}
                  </div>
                ))}
              </section>

              <div className="mb-5 flex gap-5 overflow-x-auto border-b border-black/10">
                {["全社員", "技術センター", "本社", "他拠点"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`whitespace-nowrap border-b-2 px-1 pb-3 text-sm ${
                      activeTab === tab
                        ? "border-[#1E52A0] font-medium text-[#1E52A0]"
                        : "border-transparent text-[#96908A] hover:text-[#1A1612]"
                    }`}
                  >
                    {tab === "全社員" ? "👥" : tab === "本社" ? "🏢" : "🌐"} {tab}
                  </button>
                ))}
              </div>

              <section className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl">社員一覧</h1>
                  <p className="mt-1 text-xs text-[#96908A]">
                    検索条件に合致する社員 —{" "}
                    <span className="font-bold text-[#1A1612]">
                      {filteredEmployees.length}名
                    </span>
                    を表示中
                  </p>
                </div>

                <div className="flex overflow-hidden rounded-md border border-black/20">
                  <button
                    onClick={() => setView("grid")}
                    aria-label="カード表示"
                    className={`px-3 py-1.5 ${
                      view === "grid" ? "bg-[#1E52A0] text-white" : "bg-white text-[#96908A]"
                    }`}
                  >
                    ⊞
                  </button>
                  <button
                    onClick={() => setView("list")}
                    aria-label="リスト表示"
                    className={`px-3 py-1.5 ${
                      view === "list" ? "bg-[#1E52A0] text-white" : "bg-white text-[#96908A]"
                    }`}
                  >
                    ≡
                  </button>
                </div>
              </section>

              <section
                className={
                  view === "grid"
                    ? "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                    : "flex flex-col gap-2"
                }
              >
                {paginatedEmployees.map((employee) => (
                  <button
                    key={employee.id}
                    onClick={() => setSelectedEmployee(employee)}
                    className={`relative overflow-hidden rounded-xl border border-black/[0.08] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-black/20 hover:shadow-md ${
                      view === "grid"
                        ? "flex flex-col items-center gap-1.5 px-2 py-3 text-center"
                        : "flex items-center gap-3 p-3"
                    }`}
                  >
                    <span
                      className="absolute left-0 top-0 h-[3px] w-full"
                      style={{ backgroundColor: departmentColors[employee.dept] ?? "#96908A" }}
                    />
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${
                        view === "grid" ? "h-9 w-9 text-sm" : "h-10 w-10 text-base"
                      }`}
                      style={{ backgroundColor: avatarColor(employee.name) }}
                    >
                      {initials(employee.name)}
                    </span>

                    <span className={view === "grid" ? "w-full" : "min-w-0 flex-1"}>
                      <span className="block text-[12px] font-bold leading-5">
                        {employee.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-4 text-[#96908A]">
                        {employee.role}
                      </span>
                      <span
                        className="mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold"
                        style={{
                          color: departmentColors[employee.dept],
                          backgroundColor: `${departmentColors[employee.dept]}15`,
                        }}
                      >
                        {employee.dept}
                      </span>
                    </span>

                    <span className={`flex items-center gap-1 text-[10px] text-[#96908A] ${view === "list" ? "shrink-0" : ""}`}>
                      <StatusDot status={employee.status} />
                      {employee.status} · {employee.floor}
                    </span>

                    <span className={`flex flex-wrap gap-1 ${view === "grid" ? "justify-center" : "hidden sm:flex"}`}>
                      {employee.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded border border-black/[0.08] bg-[#F4F1EC] px-1.5 py-0.5 text-[9px] text-[#54504A]"
                        >
                          {skill}
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </section>

              {filteredEmployees.length === 0 && (
                <div className="rounded-xl border border-dashed border-black/20 bg-white/50 py-16 text-center text-sm text-[#96908A]">
                  条件に一致する社員が見つかりませんでした。
                  <button onClick={resetFilters} className="ml-2 text-[#1E52A0] underline">
                    条件をリセット
                  </button>
                </div>
              )}

              {filteredEmployees.length > 0 && (
                <div className="mt-5 flex flex-col items-center gap-3 pb-4">
                  <p className="text-xs text-[#96908A]">
                    {(currentPage - 1) * ITEMS_PER_PAGE + 1}〜
                    {Math.min(currentPage * ITEMS_PER_PAGE, filteredEmployees.length)}
                    件 / 全{filteredEmployees.length}件
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      onClick={() => changePage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="rounded-md border border-black/20 bg-white px-3 py-2 text-xs disabled:opacity-30"
                    >
                      ← 前へ
                    </button>
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                      <button
                        key={pageNumber}
                        onClick={() => changePage(pageNumber)}
                        aria-current={currentPage === pageNumber ? "page" : undefined}
                        className={`h-9 min-w-9 rounded-md border px-3 text-sm ${
                          currentPage === pageNumber
                            ? "border-[#1E52A0] bg-[#1E52A0] text-white"
                            : "border-black/20 bg-white text-[#54504A] hover:border-[#1E52A0]"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                    <button
                      onClick={() => changePage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-md border border-black/20 bg-white px-3 py-2 text-xs disabled:opacity-30"
                    >
                      次へ →
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : page === "floor" ? (
            /* ================= フロアマップ ================= */
            <section className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl">フロアマップ</h1>
                <p className="mt-2 text-sm text-[#96908A]">
                  座席をクリックすると詳細を確認できます
                </p>
              </div>

              {/* 拠点・フロア選択 */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2">
                  <select
                    value={floorSite}
                    onChange={(event) => {
                      setFloorSite(event.target.value);
                      setFloorLevel(event.target.value === "本社" ? "3F" : "1F");
                    }}
                    className="rounded-md border border-black/20 bg-white px-4 py-2.5 text-sm"
                  >
                    <option value="本社">📍 本社</option>
                    <option value="技術センター">📍 技術センター</option>
                  </select>

                  <select
                    value={floorLevel}
                    onChange={(event) => setFloorLevel(event.target.value)}
                    className="rounded-md border border-black/20 bg-white px-4 py-2.5 text-sm"
                  >
                    {(floorSite === "本社" ? ["3F", "4F", "5F"] : ["1F", "2F"]).map((floor) => (
                      <option key={floor} value={floor}>
                        {floor} — {floorSite === "本社" ? "オフィス" : "技術フロア"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-[#96908A]">
                  <span className="flex items-center gap-1"><StatusDot status="在席" />在席</span>
                  <span className="flex items-center gap-1"><StatusDot status="外出中" />外出中</span>
                  <span className="flex items-center gap-1"><StatusDot status="離席中" />離席中</span>
                </div>
              </div>

              <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
                {/* 座席マップ */}
                <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                  <div className="border-b border-black/10 px-5 py-4">
                    <h2 className="font-serif text-lg">
                      {floorName} — {floorSite === "本社" ? "開発部・オフィスエリア" : "技術エリア"}
                    </h2>
                    <p className="mt-1 text-xs text-[#96908A]">
                      登録社員：{floorEmployees.length}名
                    </p>
                  </div>

                  <div className="overflow-x-auto p-4 sm:p-6">
                    <div className="min-w-[540px] rounded-xl border-2 border-[#D4CFC5] bg-[#F4F1EC] p-3 sm:p-4">
                      {/* 上側エリア */}
                      <div className="mb-4 grid grid-cols-[90px_minmax(0,1fr)_90px] gap-2 sm:grid-cols-[120px_minmax(0,1fr)_120px] sm:gap-3">
                        <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-[#D4CFC5] bg-white p-2 text-center">
                          <span className="text-xs font-semibold">会議室 A</span>
                          <span className="mt-1 text-[10px] text-[#96908A]">8名</span>
                        </div>

                        <div className="rounded-md border border-[#D4CFC5] bg-white/50 p-2 sm:p-3">
                          <p className="mb-3 text-[10px] font-bold tracking-widest text-[#96908A]">
                            開発チーム A
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {floorEmployees.slice(0, Math.ceil(floorEmployees.length / 2)).map(renderSeat)}
                          </div>
                        </div>

                        <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-[#D4CFC5] bg-white p-2 text-center">
                          <span className="text-xs font-semibold">大会議室</span>
                          <span className="mt-1 text-[10px] text-[#96908A]">共用スペース</span>
                        </div>
                      </div>

                      {/* 通路 */}
                      <div className="mb-4 flex h-10 items-center justify-center border-y border-[#D4CFC5] bg-[#EAE7E0] text-xs tracking-[0.5em] text-[#96908A]">
                        通　路
                      </div>

                      {/* 下側エリア */}
                      <div className="grid grid-cols-[90px_minmax(0,1fr)_90px] gap-2 sm:grid-cols-[120px_minmax(0,1fr)_120px] sm:gap-3">
                        <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-[#D4CFC5] bg-white p-2 text-center">
                          <span className="text-xs font-semibold">会議室 B</span>
                          <span className="mt-1 text-[10px] text-[#96908A]">4名</span>
                        </div>

                        <div className="rounded-md border border-[#D4CFC5] bg-white/50 p-2 sm:p-3">
                          <p className="mb-3 text-[10px] font-bold tracking-widest text-[#96908A]">
                            開発チーム B
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {floorEmployees.slice(Math.ceil(floorEmployees.length / 2)).map(renderSeat)}
                          </div>

                          {floorEmployees.length === 0 && (
                            <p className="py-8 text-center text-sm text-[#96908A]">
                              このフロアには登録された社員がいません。
                            </p>
                          )}
                        </div>

                        <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-[#D4CFC5] bg-white p-2 text-center">
                          <span className="text-xs font-semibold">休憩スペース</span>
                          <span className="mt-1 text-[10px] text-[#96908A]">共用エリア</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 右側：選択した座席の詳細 */}
                <aside className="rounded-xl border border-dashed border-[#D4CFC5] bg-white/50 p-6">
                  {selectedSeatEmployee && selectedSeatEmployee.floor === floorName ? (
                    <div className="text-center">
                      <div
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white"
                        style={{ backgroundColor: avatarColor(selectedSeatEmployee.name) }}
                      >
                        {initials(selectedSeatEmployee.name)}
                      </div>

                      <h3 className="mt-3 font-semibold">{selectedSeatEmployee.name}</h3>
                      <p className="mt-1 text-xs text-[#96908A]">{selectedSeatEmployee.role}</p>

                      <span
                        className="mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold"
                        style={{
                          color: departmentColors[selectedSeatEmployee.dept],
                          backgroundColor: `${departmentColors[selectedSeatEmployee.dept]}15`,
                        }}
                      >
                        {selectedSeatEmployee.dept}
                      </span>

                      <div className="mt-5 space-y-3 text-left text-sm">
                        <div className="flex justify-between border-b border-black/10 pb-2">
                          <span className="text-[#96908A]">勤務地</span>
                          <span>{selectedSeatEmployee.floor}</span>
                        </div>
                        <div className="flex justify-between border-b border-black/10 pb-2">
                          <span className="text-[#96908A]">座席番号</span>
                          <span>{selectedSeatEmployee.seat}</span>
                        </div>
                        <div className="flex justify-between border-b border-black/10 pb-2">
                          <span className="text-[#96908A]">在席状況</span>
                          <span className="flex items-center gap-2">
                            <StatusDot status={selectedSeatEmployee.status} />
                            {selectedSeatEmployee.status}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 text-left">
                        <p className="mb-2 text-xs font-bold text-[#96908A]">スキル</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedSeatEmployee.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded border border-[#1E52A0]/20 bg-[#EAF1FB] px-2 py-1 text-[10px] text-[#1E52A0]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedEmployee(selectedSeatEmployee)}
                        className="mt-5 w-full rounded-md bg-[#1E52A0] py-3 text-sm font-medium text-white transition hover:bg-[#153D7A]"
                      >
                        社員プロフィールを確認
                      </button>

                      <button
                        onClick={() => setSelectedSeatEmployee(null)}
                        className="mt-2 w-full rounded-md border border-black/10 bg-white py-2.5 text-sm text-[#54504A] hover:bg-[#F4F1EC]"
                      >
                        選択を解除
                      </button>
                    </div>
                  ) : (
                    <div className="flex min-h-44 flex-col items-center justify-center text-center">
                      <span className="text-3xl">👆</span>
                      <p className="mt-4 text-sm font-semibold text-[#54504A]">
                        座席をクリック
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[#96908A]">
                        社員の詳細と座席情報を確認できます
                      </p>
                    </div>
                  )}
                </aside>
              </div>
            </section>
          ) : (
            /* その他の画面 */
            <section className="rounded-xl border border-black/[0.08] bg-white p-6 sm:p-8">
              <p className="mb-2 text-xs font-bold tracking-widest text-[#1E52A0]">
                FRONTIER / {page.toUpperCase()}
              </p>
              <h1 className="font-serif text-2xl">
                {navItems.find((item) => item.id === page)?.label}
              </h1>
              <p className="mt-3 text-sm leading-7 text-[#96908A]">
                このページはこれから実装できます。社員検索・フロアマップは利用できます。
              </p>
              <button
                onClick={() => openPage("search")}
                className="mt-5 rounded-md bg-[#1E52A0] px-4 py-2 text-sm text-white hover:bg-[#153D7A]"
              >
                社員一覧に戻る
              </button>
            </section>
          )}
        </main>
      </div>

      {/* 社員プロフィール詳細モーダル */}
      {selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30"
          onClick={() => setSelectedEmployee(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="社員プロフィール"
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-[380px] overflow-y-auto bg-white shadow-2xl"
          >
            <div className="relative flex flex-col items-center border-b border-black/10 px-5 pb-6 pt-10">
              <button
                onClick={() => setSelectedEmployee(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F1EC] text-[#54504A]"
                aria-label="閉じる"
              >
                ✕
              </button>

              <div
                className="mb-3 flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
                style={{ backgroundColor: avatarColor(selectedEmployee.name) }}
              >
                {initials(selectedEmployee.name)}
              </div>

              <h2 className="font-serif text-xl">{selectedEmployee.name}</h2>
              <p className="mt-1 text-sm text-[#54504A]">{selectedEmployee.role}</p>

              <span
                className="mt-3 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  color: departmentColors[selectedEmployee.dept],
                  backgroundColor: `${departmentColors[selectedEmployee.dept]}15`,
                }}
              >
                {selectedEmployee.dept}
              </span>
            </div>

            <div className="space-y-6 p-5">
              <div>
                <h3 className="mb-3 text-[10px] font-bold tracking-widest text-[#96908A]">
                  基本情報
                </h3>
                {[
                  ["所属部署", selectedEmployee.dept],
                  ["勤務地", selectedEmployee.floor],
                  ["座席番号", selectedEmployee.seat],
                  ["入社年", `${selectedEmployee.year}年`],
                  ["現在の状態", selectedEmployee.status],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex gap-3 border-b border-black/[0.06] py-2.5 text-sm"
                  >
                    <span className="w-20 shrink-0 text-[#96908A]">{label}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="mb-3 text-[10px] font-bold tracking-widest text-[#96908A]">
                  スキル・資格
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedEmployee.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#1E52A0]/20 bg-[#EAF1FB] px-3 py-1.5 text-xs text-[#1E52A0]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-[10px] font-bold tracking-widest text-[#96908A]">
                  自己PR
                </h3>
                <p className="rounded-md bg-[#F4F1EC] p-4 text-sm leading-7 text-[#54504A]">
                  {selectedEmployee.pr}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedEmployee(null);
                  openPage("thanks");
                }}
                className="w-full rounded-md bg-[#1E52A0] py-3 text-sm font-medium text-white transition hover:bg-[#153D7A]"
              >
                サンクスを送る
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
