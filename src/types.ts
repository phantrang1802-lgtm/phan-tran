export interface Member {
  id: number;
  name: string;
  role: string;
  avatar: string; // Emoji avatar
  desc: string;
}

export interface TimelineStep {
  id: number;
  title: string;
  desc: string;
  duration: string;
  status: "Hoàn thành" | "Đang tiến hành" | "Chưa bắt đầu";
  challenge: string;
  materials: string[];
}

export interface RoleAssignment {
  id: number;
  roleName: string;
  memberName: string;
}

export interface ProjectData {
  className: string;
  introTitle: string;
  introDesc: string;
  resultText: string;
  members: Member[];
  steps: TimelineStep[];
  rolesAssignment: RoleAssignment[];
  imageUrlFinished: string;
  imageUrlAssembly: string;
}
