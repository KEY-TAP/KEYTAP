"use client";

import { useRef, useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import Checkbox from "@mui/material/Checkbox";
import Radio from "@mui/material/Radio";
import AlertDialog from "@/app/admin/_common/_components/AlertDialog";
import { Guide, SmallButton, UploadActions } from "@/app/admin/_common/_components/adminFormStyles";

// 최대 이미지 용량 (100KB) - 안내 문구와 동일한 기준
const MAX_IMAGE_SIZE = 100 * 1024;

// 최대 이미지 개수 - 안내 문구와 동일한 기준
const MAX_IMAGE_COUNT = 5;

// 목록 한 줄: 이미 등록된 이미지(imageId) 또는 새로 고른 파일(file)
export interface ImageItem {
  key: string;
  // 미리보기 주소
  url: string;
  name: string;
  imageId?: number;
  file?: File;
}

interface Props {
  items: ImageItem[];
  onChange: (items: ImageItem[]) => void;
  // 대표 이미지로 고른 줄의 key (없으면 null)
  primaryKey: string | null;
  onPrimaryChange: (key: string | null) => void;
}

export default function ImageUpload({ items, onChange, primaryKey, onPrimaryChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  // 등록되지 않은 이미지 안내 문구 (용량·개수 기준에 맞지 않는 이미지)
  const [rejectedMessage, setRejectedMessage] = useState("");

  // 체크된 이미지 목록 ('선택 삭제'로 지울 이미지)
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);

  const handleAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);

    const oversizedFiles = selected.filter((file) => file.size > MAX_IMAGE_SIZE);
    const validFiles = selected.filter((file) => file.size <= MAX_IMAGE_SIZE);

    // 남은 자리만큼만 앞에서부터 추가 (이미 등록된 이미지도 개수에 포함)
    const remainingCount = Math.max(MAX_IMAGE_COUNT - items.length, 0);
    const addedFiles = validFiles.slice(0, remainingCount);
    const exceededFiles = validFiles.slice(remainingCount);

    if (addedFiles.length > 0) {
      const addedItems = addedFiles.map((file) => {
        const url = URL.createObjectURL(file);

        return { key: url, url, name: file.name, file };
      });

      onChange([...items, ...addedItems]);
    }

    const messages: string[] = [];

    if (oversizedFiles.length > 0) {
      messages.push(`다음 이미지가 최대 용량(100KB)을 초과하여 등록되지 않았습니다.\n\n${oversizedFiles.map((file) => file.name).join("\n")}`);
    }

    if (exceededFiles.length > 0) {
      messages.push(`이미지는 최대 ${MAX_IMAGE_COUNT}개까지 등록할 수 있어 다음 이미지는 등록되지 않았습니다.\n\n${exceededFiles.map((file) => file.name).join("\n")}`);
    }

    if (messages.length > 0) {
      setRejectedMessage(messages.join("\n\n"));
    }

    e.target.value = "";
  };

  const handleCheck = (key: string) => {
    setCheckedKeys((prev) => (prev.includes(key) ? prev.filter((checkedKey) => checkedKey !== key) : [...prev, key]));
  };

  const handleDeleteSelected = () => {
    const remainingItems = items.filter((item) => !checkedKeys.includes(item.key));

    onChange(remainingItems);
    setCheckedKeys([]);

    // 대표 이미지를 지우면 남은 이미지 중 첫 번째를 대표로 지정
    if (primaryKey !== null && checkedKeys.includes(primaryKey)) {
      onPrimaryChange(remainingItems[0]?.key ?? null);
    }
  };

  return (
    <>
      <Guide>
        최대 5개까지 등록할 수 있습니다.
        <br />
        체크하면 대표 이미지로 등록됩니다. 권장 사이즈 300 × 300 px, 최대 이미지 사이즈 100kb까지 가능합니다.
      </Guide>

      <UploadActions>
        <SmallButton onClick={() => inputRef.current?.click()} disabled={items.length >= MAX_IMAGE_COUNT}>
          사진 추가
        </SmallButton>

        <SmallButton onClick={handleDeleteSelected} disabled={checkedKeys.length === 0}>
          선택 삭제
        </SmallButton>

        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleAdd} />
      </UploadActions>

      {items.length > 0 && (
        <ImageList>
          <HeaderRow>
            <span />
            <span>미리보기</span>
            <span />
            <PrimaryHeader>대표 이미지</PrimaryHeader>
          </HeaderRow>

          {items.map((item, index) => {
            // 등록된 이미지는 이름이 모두 같아서 화면 낭독기가 구분할 수 있게 순서를 붙임
            const label = item.file ? item.name : `${item.name} ${index + 1}`;

            return (
              <ImageRow key={item.key}>
                <RowCheckbox
                  size="small"
                  slotProps={{ input: { "aria-label": `${label} 선택` } }}
                  checked={checkedKeys.includes(item.key)}
                  onChange={() => handleCheck(item.key)}
                />

                <PreviewImage src={item.url} alt="" />

                <FileName title={item.name}>{item.name}</FileName>

                {/* 대표 이미지는 하나만 고를 수 있고, 다시 누르면 해제 */}
                <PrimaryRadio
                  size="small"
                  name="primary-image"
                  checked={primaryKey === item.key}
                  slotProps={{ input: { "aria-label": `${label} 대표 이미지로 등록` } }}
                  onChange={() => onPrimaryChange(item.key)}
                  onClick={() => {
                    if (primaryKey === item.key) onPrimaryChange(null);
                  }}
                />
              </ImageRow>
            );
          })}
        </ImageList>
      )}

      <AlertDialog open={rejectedMessage !== ""} title="이미지 등록 실패" message={rejectedMessage} onClose={() => setRejectedMessage("")} />
    </>
  );
}

const ImageList = styled("div")({ marginTop: "16px" });

// 체크박스 / 미리보기 / 파일 이름 / 대표 이미지
const ImageRow = styled("div")({
  display: "grid",
  gridTemplateColumns: "24px 72px minmax(0, 1fr) 90px",
  alignItems: "center",
  gap: "16px",
  minHeight: "84px",
  padding: "0 16px",
  fontSize: "15px",
});

const HeaderRow = styled(ImageRow)(({ theme }) => ({
  minHeight: "40px",
  borderRadius: "8px",
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.background.subtle,
  fontSize: "14px",
  fontWeight: 600,
}));

const PrimaryHeader = styled("span")({ textAlign: "center" });

const RowCheckbox = styled(Checkbox)({ padding: 0 });

const PrimaryRadio = styled(Radio)({
  padding: 0,
  justifySelf: "center",
});

const PreviewImage = styled("img")(({ theme }) => ({
  width: "60px",
  height: "60px",
  borderRadius: "8px",
  display: "block",
  objectFit: "cover",
  backgroundColor: theme.palette.secondary.main,
}));

const FileName = styled("span")({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});
