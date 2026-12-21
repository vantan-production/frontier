// バックエンドの DTO(app/backend/.../dto)と同じ形。キーは JSON のまま snake_case にしている。

export type PageMeta = {
  page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
};

export type Role = "EMPLOYEE" | "ADMIN";

/** 0: 退職 / 1: 在籍 */
export type EmployeeStatus = 0 | 1;

/** 0: 申請中 / 1: 承認済み / 2: 却下 */
export type ChangeRequestStatus = 0 | 1 | 2;

/** 1: 初級 / 2: 中級 / 3: 上級 */
export type Proficiency = 1 | 2 | 3;

export type Department = { department_id: number; department_name: string };
export type Position = {
  position_id: number;
  position_name: string;
  rank: number | null;
};
export type EmploymentType = {
  employment_type_id: number;
  employment_type_name: string;
};
export type Skill = {
  skill_id: number;
  skill_name: string;
  category: string | null;
};
export type Certification = {
  certification_id: number;
  certification_name: string;
};
export type Project = {
  project_id: number;
  project_name: string;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
};
export type Site = { site_id: number; site_name: string; address: string | null };
export type Floor = {
  floor_id: number;
  floor_name: string;
  floor_number: number;
  map_image_url: string | null;
};
export type Seat = {
  seat_id: number;
  seat_number: string;
  position_x: number;
  position_y: number;
  floor: Floor;
  site: Site;
};

export type EmployeeSkill = {
  skill_id: number;
  skill_name: string;
  proficiency: Proficiency;
  experience_years: number | null;
};
export type EmployeeCertification = {
  certification_id: number;
  certification_name: string;
  acquire_date: string;
};
export type EmployeeProject = {
  project_id: number;
  project_name: string;
  role_in_project: string | null;
  start_date: string | null;
  end_date: string | null;
};

export type EmployeeSummary = {
  employee_id: number;
  name: string;
  image_url: string | null;
  department: Department;
  position: Position | null;
};

export type EmployeeListItem = EmployeeSummary & {
  name_kana: string | null;
  skills: EmployeeSkill[];
};

export type EmployeeDetail = EmployeeListItem & {
  employee_code: string;
  /** 本人または ADMIN が見るときだけ含まれる */
  email?: string;
  /** 本人または ADMIN が見るときだけ含まれる */
  tel?: string;
  hobby: string | null;
  self_pr: string | null;
  hire_date: string;
  status: EmployeeStatus;
  /** 本人が自分を見るときだけ含まれる */
  role?: Role;
  employment_type: EmploymentType;
  seat: Seat | null;
  certifications: EmployeeCertification[];
  projects: EmployeeProject[];
};

export type SeatOccupancy = {
  seat_id: number;
  seat_number: string;
  position_x: number;
  position_y: number;
  employee: EmployeeSummary | null;
};
export type FloorSeats = { floor: Floor; seats: SeatOccupancy[] };

export type ThanksMessage = {
  message_id: number;
  from_employee: EmployeeSummary;
  to_employee: EmployeeSummary;
  body: string;
  sent_at: string;
};

export type ChangeRequest = {
  request_id: number;
  target_employee: EmployeeSummary;
  target_field: string;
  before_value: string | null;
  after_value: string;
  reason: string | null;
  status: ChangeRequestStatus;
  requested_at: string;
  reviewed_by: EmployeeSummary | null;
  reviewed_at: string | null;
  review_comment: string | null;
};

export type ImportJob = {
  job_id: string;
  status: "processing" | "completed" | "failed";
  total_rows?: number;
  success_rows?: number;
  error_rows?: number;
  errors?: { row: number; reason: string }[];
};

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};
export type RefreshResponse = { access_token: string; expires_in: number };
