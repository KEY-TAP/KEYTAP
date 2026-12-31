"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteUserClient, getCurrentUserId, getCurrentUserRole, updateUserRoleClient } from "@/lib/api/usersClient";
import SearchField from "../../_common/_components/SearchField";
import { confirmDelete } from "../../_common/confirmDelete";
import { showAlert } from "@/store/useDialogStore";
import {
  TopBar,
  TotalCount,
  TableArea,
  TableHeader,
  TableRow,
  NameText,
  DataText,
  EmptyText,
  RowMenuButton,
  RowMenu,
  RowMenuItem,
  TableActions,
  OutlineButton,
} from "../../_common/_components/tableStyles";

// mui
import { styled } from "@mui/material/styles";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import { SELECT_MENU_SX } from "@/common/components/menuSx";

interface User {
  user_id: string;
  email: string;
  name: string;
  phone: string;
  user_role: string;
  created_at: string;
}

interface Props {
  users: User[];
}

// role 한글 표시
const roleLabel: Record<string, string> = {
  user: "정회원",
  admin: "관리자",
  super_admin: "슈퍼관리자",
};

const TABLE_COLUMNS = "44px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr) 150px minmax(0, 1fr) 44px";

export default function UserTable({ users }: Props) {
  const router = useRouter();

  // 현재 로그인한 유저의 role
  const [myRole, setMyRole] = useState<"user" | "admin" | "super_admin" | null>(null);
  // 현재 로그인한 유저의 아이디 (본인 줄은 회원 유형 변경 불가)
  const [myUserId, setMyUserId] = useState<string | null>(null);

  // 점 3개 메뉴 상태
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // 검색어 상태
  const [keyword, setKeyword] = useState("");

  // 현재 로그인한 유저 role 가져오기
  useEffect(() => {
    getCurrentUserRole().then(setMyRole);
    getCurrentUserId().then(setMyUserId);
  }, []);

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, id: string) => {
    setAnchorEl(e.currentTarget);
    setSelectedId(id);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  // 회원 유형 변경 권한 체크
  // 본인 계정은 변경 불가 (스스로 권한을 내려 되돌릴 수 없게 되는 것 방지)
  // admin → 정회원·관리자 계정만 변경 가능 (슈퍼관리자 지정 불가)
  // super_admin → 본인 외 모든 계정 변경 가능
  const canChangeRole = (targetUserId: string, targetRole: string) => {
    if (!myUserId || targetUserId === myUserId) return false;
    if (myRole === "super_admin") return true;
    if (myRole === "admin" && targetRole !== "super_admin") return true;

    return false;
  };

  // 삭제 권한 체크
  // admin → user만 삭제 가능
  // super_admin → admin, user 모두 삭제 가능
  const canDelete = (targetRole: string) => {
    if (myRole === "super_admin") return true;
    if (myRole === "admin" && targetRole === "user") {
      return true;
    }

    return false;
  };

  const handleDelete = async () => {
    const target = users.find((user) => user.user_id === selectedId);

    handleMenuClose();
    if (!target) return;

    if (!(await confirmDelete("회원", `${target.name} (${target.email})`, "계정이 삭제되어 더 이상 로그인할 수 없습니다."))) return;

    try {
      await deleteUserClient(target.user_id);
      router.refresh(); // 삭제 후 목록 새로고침
    } catch (error) {
      await showAlert(error instanceof Error ? error.message : "회원 삭제 중 오류가 발생했습니다.", "삭제 실패");
    }
  };

  // role 변경 (셀렉트박스 클릭 시)
  const handleRoleChange = async (userId: string, newRole: string) => {
    await updateUserRoleClient(userId, newRole);
    router.refresh();
  };

  // 유저명 검색
  const filterUsers = users.filter((user) => {
    if (!keyword) return true;

    return user.name.toLowerCase().includes(keyword.toLowerCase());
  });

  return (
    <>
      <TopBar>
        <TotalCount>
          전체<strong>{users.length}</strong>
        </TotalCount>

        <SearchField placeholder="유저명 검색" value={keyword} onChange={setKeyword} />
      </TopBar>

      <TableArea>
        <div>
          <TableHeader columns={TABLE_COLUMNS}>
            <span>No.</span>
            <span>아이디</span>
            <span>이름</span>
            <span>연락처</span>
            <span>회원 유형</span>
            <span>가입일</span>
            <span />
          </TableHeader>

          {filterUsers.map((user, index) => (
            <TableRow key={user.user_id} columns={TABLE_COLUMNS}>
              <span>{index + 1}</span>

              <DataText title={user.email}>{user.email}</DataText>

              <NameText title={user.name}>{user.name}</NameText>

              <DataText title={user.phone}>{user.phone}</DataText>

              {/*
                회원 유형 셀렉트박스
                클릭하면 바로 role 변경 가능
                admin, super_admin만 변경 가능
                일반 관리자(admin)는 정회원↔관리자만 변경 가능 (슈퍼관리자 계정은 글자로 표시)
                본인 계정은 글자로 표시 (변경 불가)
              */}
              {canChangeRole(user.user_id, user.user_role) ? (
                <RoleSelect
                  value={user.user_role}
                  onChange={(e) => handleRoleChange(user.user_id, e.target.value as string)}
                  IconComponent={ExpandMoreIcon}
                  MenuProps={{ sx: SELECT_MENU_SX }}
                  inputProps={{ "aria-label": `${user.name} 회원 유형` }}
                >
                  <MenuItem value="user">정회원</MenuItem>
                  <MenuItem value="admin">관리자</MenuItem>
                  {myRole === "super_admin" && <MenuItem value="super_admin">슈퍼관리자</MenuItem>}
                </RoleSelect>
              ) : (
                <DataText>{roleLabel[user.user_role] ?? user.user_role}</DataText>
              )}

              {/* created_at 앞 10자리만 표시 */}
              <DataText>{user.created_at.slice(0, 10)}</DataText>

              {/* 삭제 권한 있을 때만 점 3개 버튼 표시 */}
              {canDelete(user.user_role) && (
                <RowMenuButton
                  label={`${user.name} 관리 메뉴`}
                  open={selectedId === user.user_id}
                  onClick={(e) => handleMenuOpen(e, user.user_id)}
                />
              )}
            </TableRow>
          ))}

          {keyword && filterUsers.length === 0 && <EmptyText>검색 결과가 없습니다</EmptyText>}
        </div>
      </TableArea>

      <TableActions>
        <OutlineButton>전체 목록 내보내기</OutlineButton>
      </TableActions>

      <RowMenu anchorEl={anchorEl} onClose={handleMenuClose}>
        <RowMenuItem danger onClick={handleDelete}>
          삭제
        </RowMenuItem>
      </RowMenu>
    </>
  );
}

const RoleSelect = styled(Select)(({ theme }) => ({
  width: "100%",
  height: "44px",
  fontSize: "16px",
  letterSpacing: "normal",

  "& .MuiSelect-select": { padding: "0 40px 0 16px" },

  "& .MuiSelect-icon": {
    right: "12px",
    color: theme.palette.text.primary,
    fontSize: "20px",
  },
}));
