import { Tag } from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

type Status = "pending" | "approved" | "completed" | "rejected";

const STATUS_CONFIG: Record<
  Status,
  { label: string; color: string; icon: React.ReactNode }
> = {
  pending: { label: "Menunggu", color: "gold", icon: <ClockCircleOutlined /> },
  approved: { label: "Disetujui", color: "green", icon: <CheckCircleOutlined /> },
  completed: { label: "Selesai", color: "green", icon: <CheckCircleOutlined /> },
  rejected: { label: "Ditolak", color: "red", icon: <CloseCircleOutlined /> },
};

export function StatusTag({ status }: { status: Status }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <Tag icon={cfg.icon} color={cfg.color} style={{ margin: 0 }}>
      {cfg.label}
    </Tag>
  );
}
