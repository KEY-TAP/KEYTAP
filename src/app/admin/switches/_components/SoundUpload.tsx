"use client";

import { useRef, useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AlertDialog from "@/app/admin/_common/_components/AlertDialog";
import { Guide, SmallButton, UploadActions } from "@/app/admin/_common/_components/adminFormStyles";
import { SELECT_MENU_SX } from "@/common/components/menuSx";
import SoundPreview from "./SoundPreview";
import { SOUND_TYPE_LABELS, type SoundType } from "@/types/sound";

// 최대 사운드 용량 (1MB) - 단타음은 수십 KB, 10초 내외 연속음도 300KB 이하라 충분한 기준
const MAX_SOUND_SIZE = 1024 * 1024;

// mp3 파일인지 확인 (파일 선택 창에서 '모든 파일'로 바꿔 고를 수 있어 확장자로 한 번 더 확인)
const isMp3File = (file: File) => /\.mp3$/i.test(file.name);

// 고른 파일을 미리듣기 주소로 변환 (다시 그릴 때마다 주소가 바뀌어 재생이 끊기지 않도록 한 번만 만듦)
const fileUrls = new WeakMap<File, string>();

const getFileUrl = (file: File) => {
  const url = fileUrls.get(file) ?? URL.createObjectURL(file);
  fileUrls.set(file, url);

  return url;
};

interface SoundFile {
  file: File;
  soundType: SoundType;
}

interface ExistingSound {
  sound_id: number;
  sound_url: string;
  sound_type: string;
}

interface Props {
  soundFiles: SoundFile[];
  onChange: (soundFiles: SoundFile[]) => void;
  existingSounds?: ExistingSound[];
  onDeleteExisting?: (soundId: number) => void;
}

export default function SoundUpload({ soundFiles, onChange, existingSounds = [], onDeleteExisting }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  // 체크된 항목 인덱스 목록
  const [checkedIndexes, setCheckedIndexes] = useState<number[]>([]);

  // 등록되지 않은 파일 안내 문구 (형식·용량 기준에 맞지 않는 파일)
  const [rejectedMessage, setRejectedMessage] = useState("");

  const handleAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);

    const wrongTypeFiles = selected.filter((file) => !isMp3File(file));
    const oversizedFiles = selected.filter((file) => isMp3File(file) && file.size > MAX_SOUND_SIZE);
    const validFiles = selected.filter((file) => isMp3File(file) && file.size <= MAX_SOUND_SIZE);

    if (validFiles.length > 0) {
      const newFiles: SoundFile[] = validFiles.map((file) => ({
        file,
        soundType: "single",
      }));

      onChange([...soundFiles, ...newFiles]);
    }

    const messages: string[] = [];

    if (wrongTypeFiles.length > 0) {
      messages.push(`다음 파일은 MP3 형식이 아니라 등록되지 않았습니다.\n\n${wrongTypeFiles.map((file) => file.name).join("\n")}`);
    }

    if (oversizedFiles.length > 0) {
      messages.push(`다음 사운드가 최대 용량(1MB)을 초과하여 등록되지 않았습니다.\n\n${oversizedFiles.map((file) => file.name).join("\n")}`);
    }

    if (messages.length > 0) {
      setRejectedMessage(messages.join("\n\n"));
    }

    e.target.value = "";
  };

  const handleCheck = (index: number) => {
    setCheckedIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const handleDeleteSelected = () => {
    onChange(soundFiles.filter((_, index) => !checkedIndexes.includes(index)));

    setCheckedIndexes([]);
  };

  const handleTypeChange = (index: number, soundType: SoundType) => {
    const updated = soundFiles.map((sound, i) =>
      i === index
        ? {
            ...sound,
            soundType,
          }
        : sound,
    );

    onChange(updated);
  };

  return (
    <>
      <Guide>
        MP3 형식의 사운드 파일을 최대 1MB까지 등록할 수 있습니다.
        <br />
        사운드 유형을 선택해주세요. (Spacebar: 스페이스바, Stabilizer: Enter·Backspace·Shift 공용)
      </Guide>

      {existingSounds.length > 0 && (
        <ExistingArea>
          <ExistingTitle>등록된 사운드</ExistingTitle>

          {existingSounds.map((sound) => {
            const label = `${SOUND_TYPE_LABELS[sound.sound_type as SoundType] ?? sound.sound_type} 사운드`;

            return (
              <ExistingRow key={sound.sound_id}>
                <SoundPreview src={sound.sound_url} label={label} />

                <ExistingName>{label}</ExistingName>

                <DeleteButton aria-label={`${label} 삭제`} onClick={() => onDeleteExisting?.(sound.sound_id)}>
                  삭제
                </DeleteButton>
              </ExistingRow>
            );
          })}
        </ExistingArea>
      )}

      <UploadActions>
        <SmallButton onClick={() => inputRef.current?.click()}>사운드 추가</SmallButton>

        <SmallButton disabled={checkedIndexes.length === 0} onClick={handleDeleteSelected}>
          선택 삭제
        </SmallButton>

        <input ref={inputRef} type="file" accept=".mp3,audio/mpeg" multiple hidden onChange={handleAdd} />
      </UploadActions>

      {soundFiles.length > 0 && (
        <SoundList>
          <HeaderRow>
            <span />
            <span>미리듣기</span>
            <span />
            <span>사운드 유형</span>
          </HeaderRow>

          {soundFiles.map((sound, index) => (
            <SoundRow key={index}>
              <RowCheckbox
                size="small"
                slotProps={{ input: { "aria-label": `${sound.file.name} 선택` } }}
                checked={checkedIndexes.includes(index)}
                onChange={() => handleCheck(index)}
              />

              <SoundPreview src={getFileUrl(sound.file)} label={sound.file.name} />

              <FileName title={sound.file.name}>{sound.file.name}</FileName>

              <TypeSelect
                value={sound.soundType}
                onChange={(event) => handleTypeChange(index, event.target.value as SoundType)}
                IconComponent={ExpandMoreIcon}
                MenuProps={{ sx: SELECT_MENU_SX }}
                inputProps={{ "aria-label": `${sound.file.name} 사운드 유형` }}
              >
                {Object.entries(SOUND_TYPE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TypeSelect>
            </SoundRow>
          ))}
        </SoundList>
      )}

      {/* 다이얼로그는 화면 위에 따로 띄워지므로 레이아웃에는 영향 없음 */}
      <AlertDialog open={rejectedMessage !== ""} title="사운드 등록 실패" message={rejectedMessage} onClose={() => setRejectedMessage("")} />
    </>
  );
}

const ExistingArea = styled("div")({ marginTop: "20px" });

const ExistingTitle = styled("h3")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: "15px",
  fontWeight: 600,
  lineHeight: 1.5,
}));

const ExistingRow = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px 16px",
  padding: "12px 0",
  borderBottom: `1px solid ${theme.palette.grey[100]}`,
}));

const ExistingName = styled("span")({
  flex: 1,
  minWidth: "100px",
  fontSize: "15px",
});

const DeleteButton = styled(Button)(({ theme }) => ({
  height: "44px",
  padding: "0 12px",
  color: theme.palette.error.main,
  fontSize: "15px",
  letterSpacing: "normal",
}));

const SoundList = styled("div")({ marginTop: "16px" });

// 체크박스 / 미리듣기 / 파일 이름 / 사운드 유형
const SoundRow = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "24px minmax(0, 260px) minmax(0, 1fr) 170px",
  alignItems: "center",
  gap: "16px",
  minHeight: "76px",
  padding: "0 16px",
  fontSize: "15px",

  // 좁은 화면에서는 유형 선택을 아래 줄로 내림
  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "24px minmax(0, 1fr)",
    gap: "8px 16px",
    padding: "12px 16px",

    "& > :nth-of-type(n + 3)": { gridColumn: 2 },
  },
}));

const HeaderRow = styled(SoundRow)(({ theme }) => ({
  minHeight: "40px",
  borderRadius: "8px",
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.background.subtle,
  fontSize: "14px",
  fontWeight: 600,

  [theme.breakpoints.down("sm")]: { display: "none" },
}));

const RowCheckbox = styled(Checkbox)({ padding: 0 });

const FileName = styled("span")({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const TypeSelect = styled(Select)(({ theme }) => ({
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
