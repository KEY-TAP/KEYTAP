"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { styled } from "@mui/material/styles";
import {
  createSwitchClient,
  updateSwitchClient,
  uploadSoundClient,
  deleteSoundClient,
} from "@/lib/api/switchesClient";
import {
  FormWrap,
  Section,
  SectionTitle,
  FieldGrid,
  FieldLabel,
  AdminInput,
  StickyActions,
} from "@/app/admin/_common/_components/adminFormStyles";
import { PlainButton, PrimaryButton } from "@/app/admin/_common/_components/tableStyles";
import OptionSelect from "@/common/components/OptionSelect";
import SoundUpload from "./SoundUpload";
import { SOUND_TYPE_LABELS, type SoundType } from "@/types/sound";
import { confirmDelete } from "@/app/admin/_common/confirmDelete";
import { showAlert } from "@/store/useDialogStore";

interface Sound {
  sound_id: number;
  sound_url: string;
  sound_type: string;
}

interface SwitchData {
  switch_id: number;
  switch_name: string;
  switch_type: string;
  manufacture: string | null;
  sounds: Sound[] | null;
}

interface Props {
  switchData?: SwitchData;
}

interface SoundFile {
  file: File;
  soundType: SoundType;
}

const SWITCH_TYPES = [
  { value: "linear", label: "리니어" },
  { value: "tactile", label: "택타일" },
  { value: "clicky", label: "클리키" },
];

export default function SwitchForm({ switchData }: Props) {
  const router = useRouter();
  const isEdit = !!switchData;

  const [switchName, setSwitchName] = useState(switchData?.switch_name ?? "");
  const [switchType, setSwitchType] = useState(switchData?.switch_type ?? "");
  const [manufacture, setManufacture] = useState(switchData?.manufacture ?? "");
  const [soundFiles, setSoundFiles] = useState<SoundFile[]>([]);
  const [existingSounds, setExistingSounds] = useState<Sound[]>(switchData?.sounds ?? []);
  const [loading, setLoading] = useState(false);

  // 기존에 등록된 사운드 삭제 (Storage + DB)
  const handleDeleteExistingSound = async (soundId: number) => {
    const target = existingSounds.find((sound) => sound.sound_id === soundId);
    if (!target) return;

    const label = SOUND_TYPE_LABELS[target.sound_type as SoundType] ?? target.sound_type;
    if (!(await confirmDelete("사운드", `${label} 사운드`, "'수정 완료'를 누르지 않아도 바로 삭제됩니다."))) return;

    try {
      await deleteSoundClient(soundId, target.sound_url);
      setExistingSounds((prev) => prev.filter((sound) => sound.sound_id !== soundId));
    } catch {
      await showAlert("사운드를 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.", "삭제 실패");
    }
  };

  const handleSubmit = async () => {
    if (!switchName || !switchType) return;

    setLoading(true);

    try {
      if (isEdit && switchData) {
        await updateSwitchClient(switchData.switch_id, {
          switch_name: switchName,
          switch_type: switchType,
          manufacture,
        });

        if (soundFiles.length > 0) {
          await Promise.all(
            soundFiles.map((sound) =>
              uploadSoundClient(sound.file, switchData.switch_id, sound.soundType),
            ),
          );
        }
      } else {
        const created = await createSwitchClient({
          switch_name: switchName,
          switch_type: switchType,
          manufacture,
        });

        if (soundFiles.length > 0) {
          await Promise.all(
            soundFiles.map((sound) =>
              uploadSoundClient(sound.file, created.switch_id, sound.soundType),
            ),
          );
        }
      }

      router.push("/admin/switches");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormWrap>
      <Section>
        <SectionTitle>스위치 정보</SectionTitle>

        <FieldGrid>
          <FieldLabel htmlFor="switch-name">스위치명</FieldLabel>
          <AdminInput
            id="switch-name"
            placeholder="스위치명을 입력해주세요."
            value={switchName}
            onChange={(event) => setSwitchName(event.target.value)}
          />

          <FieldLabel htmlFor="switch-type">스위치 타입</FieldLabel>
          <SelectWrap>
            <OptionSelect
              InputComponent={AdminInput}
              id="switch-type"
              name="switchType"
              value={switchType}
              options={SWITCH_TYPES}
              onChange={setSwitchType}
              placeholder="스위치 타입 불러오기"
              allowEmpty={false}
            />
          </SelectWrap>

          <FieldLabel htmlFor="switch-manufacture">제조사</FieldLabel>
          <AdminInput
            id="switch-manufacture"
            placeholder="제조사를 입력해주세요."
            value={manufacture}
            onChange={(event) => setManufacture(event.target.value)}
          />
        </FieldGrid>
      </Section>

      <Section>
        <SectionTitle>스위치 사운드</SectionTitle>

        <SoundUpload
          soundFiles={soundFiles}
          onChange={setSoundFiles}
          existingSounds={existingSounds}
          onDeleteExisting={handleDeleteExistingSound}
        />
      </Section>

      <StickyActions>
        <PlainButton onClick={() => router.push("/admin/switches")}>취소</PlainButton>

        <PrimaryButton onClick={handleSubmit} disabled={loading}>
          {loading ? "등록 중..." : isEdit ? "수정 완료" : "스위치 등록"}
        </PrimaryButton>
      </StickyActions>
    </FormWrap>
  );
}

const SelectWrap = styled("div")({ maxWidth: "320px" });
