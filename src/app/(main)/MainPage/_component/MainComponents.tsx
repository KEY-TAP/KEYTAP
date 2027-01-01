"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PLAY_ICON } from "@/common/icons/icons";
import { useProductStore } from "@/store/useProductStore";

// mui
import { styled, alpha } from "@mui/material/styles";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

// utils
import { COMPACT_LAYOUT, KEYBOARD_LAYOUTS } from "@/utils/keyboardLayouts";
import { KEYBOARD_COLORS, type KeyboardColor } from "@/utils/keycapColors";
import { recordPlayClient } from "@/lib/api/playsClient";
import { playKeySound, preloadKeySound, unlockKeySound } from "@/utils/keySound";
import { KEY_SOUND_TYPES, findKeySound, getInputKeyCode } from "@/utils/keySoundType";
import type { KeyItem, KeyKind, KeyboardDecoration } from "@/types/keyboard.type";
import SourceCredit from "@/common/components/SourceCredit";
import MoreButton from "@/common/components/MoreButton";
import { useBottomSheetStore } from "@/store/useBottomSheetStore";

// 키보드로 조작하는 요소들: 여기에 포커스가 있을 땐 Enter/Space/방향키 등을 가로채지 않음
const CONTROL_SELECTOR =
  'button, a[href], summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"]';

const DISPLAY_PLACEHOLDER = "입력한 텍스트가 이곳에 표시됩니다";
// 모바일은 입력창을 눌러야 키보드가 열리므로 누르는 곳임을 알려줌
const MOBILE_PLACEHOLDER = "이곳을 터치하여 입력해보세요";

// 키 종류별로 색을 다르게 표시 (글자·숫자·기호 / Tab, Shift 같은 기능 키 / 스페이스바)
const getKeyKind = (key: KeyItem): KeyKind => {
  if (key.kind) return key.kind;
  if (key.code === "Space") return "space";
  return key.label.length > 1 ? "modifier" : "letter";
};

// 제품별 색을 CSS 변수로 넘겨서, 제품을 바꿔도 키마다 스타일을 새로 만들지 않게 함
const getKeyboardColorVars = (color: KeyboardColor) =>
  ({
    "--case": color.case,
    "--case-side": color.caseSide,
    "--plate": color.plate,
    "--letter-top": color.letter.top,
    "--letter-side": color.letter.side,
    "--letter-text": color.letter.text,
    "--modifier-top": color.modifier.top,
    "--modifier-side": color.modifier.side,
    "--modifier-text": color.modifier.text,
    "--space-top": color.space.top,
    "--space-side": color.space.side,
    "--space-text": color.space.text,
    "--pressed-top": color.pressed.top,
    "--pressed-text": color.pressed.text,
    "--accent-top": color.accent?.top ?? color.modifier.top,
    "--accent-side": color.accent?.side ?? color.modifier.side,
    "--accent-text": color.accent?.text ?? color.modifier.text,
    "--accent-pressed-top": color.accentPressedTop,
  }) as React.CSSProperties;

interface Sound {
  sound_id: number;
  sound_url: string;
  sound_type: string;
}

interface SwitchOption {
  product_switch_id?: number; // product_switches.id (재생 기록용)
  switch_id: number;
  switch_name: string;
  switch_type: string;
  is_default: boolean;
  sounds: Sound[];
}

interface Product {
  product_id: number;
  product_name: string;
  image_url: string | null;
  source_text?: string | null;
  switches: SwitchOption[];
}

interface Props {
  products: Product[];
}

export default function MainComponent({ products }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isMdUp = useMediaQuery(theme.breakpoints.up("md"));
  const isLgUp = useMediaQuery(theme.breakpoints.up("lg"));
  const mobileInputRef = useRef<HTMLTextAreaElement | null>(null);
  const desktopInputRef = useRef<HTMLTextAreaElement | null>(null);

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [typedText, setTypedText] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true); // 사운드 on/off 토글, 기본값 ON

  // 전역 상태에서 선택된 제품 + 스위치 가져오기
  const { selectedProduct, selectedSwitchId, setSelectedProduct, setSelectedSwitchId } = useProductStore();

  // 제품 정보의 More 버튼: 바텀시트 열기 + 화면에 보이는지 알려서 떠 있는 More를 숨김
  const isSheetOpen = useBottomSheetStore((state) => state.isOpen);
  const setSheetOpen = useBottomSheetStore((state) => state.setOpen);
  const inlineMoreVisible = useBottomSheetStore((state) => state.inlineMoreVisible);
  const setInlineMoreVisible = useBottomSheetStore((state) => state.setInlineMoreVisible);
  const inlineMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const target = inlineMoreRef.current;
    if (!target) return;

    // 제품 정보의 More가 절반(높이 48px 중 24px) 이상 보이면 그것만, 아니면 떠 있는 More만 보여줌
    // (More가 두 개 보이거나 하나도 안 보이는 상황을 막음)
    const HALF_VISIBLE = 0.5;
    const observer = new IntersectionObserver(
      ([entry]) => setInlineMoreVisible(entry.intersectionRatio >= HALF_VISIBLE),
      { threshold: [0, HALF_VISIBLE] },
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      setInlineMoreVisible(null);
    };
  }, [setInlineMoreVisible]);

  // 선택된 제품 안에서 실제로 사운드를 재생할 스위치
  const selectedSwitch = selectedProduct?.switches.find((sw) => sw.switch_id === selectedSwitchId) ?? selectedProduct?.switches[0] ?? null;

  // 선택된 제품의 키캡 색 (등록되지 않은 제품은 undefined → KeyboardCase의 기본 색)
  const keyboardColor = selectedProduct ? KEYBOARD_COLORS[selectedProduct.product_id] : undefined;

  // 선택된 제품의 실제 배열 (등록되지 않은 제품이나 키가 너무 작아지는 폭에서는 60% 배열)
  const productLayout = selectedProduct ? KEYBOARD_LAYOUTS[selectedProduct.product_id] : undefined;
  const canShowProductLayout = productLayout?.minWidth === "lg" ? isLgUp : isMdUp;
  const keyboardLayout = productLayout && canShowProductLayout ? productLayout : COMPACT_LAYOUT;

  // 첫 제품이 정해지기 전에 기본 키보드가 잠깐 보였다가 바뀌지 않게, 그동안은 자리만 잡아둠
  const isChoosingProduct = products.length > 0 && !selectedProduct;

  // long 사운드 오디오 객체 (재생/정지 제어용)
  const longAudioRef = useRef<HTMLAudioElement | null>(null);

  // 첫 진입 시 랜덤으로 제품 선택
  useEffect(() => {
    if (products.length === 0) return;
    if (selectedProduct) return;

    const randomIndex = Math.floor(Math.random() * products.length);
    setSelectedProduct(products[randomIndex]);
  }, [products, selectedProduct, setSelectedProduct]);

  // 키 누를 때마다 타건음 재생 (Space·스테빌라이저 키는 전용 소리, 없으면 single)
  const playSound = (code?: string) => {
    if (!isSoundOn) return;
    if (!selectedSwitch) return;
    const keySound = findKeySound(selectedSwitch.sounds, code);
    if (!keySound) return;

    // 미리 받아둔 소리가 있으면 바로 재생 (모바일에서도 지연 없이 연타 가능)
    if (playKeySound(keySound.sound_url)) return;

    // 아직 로드 전이거나 Web Audio를 못 쓰는 환경이면 기존 방식으로 재생
    preloadKeySound(keySound.sound_url);
    const audio = new Audio(keySound.sound_url);
    audio.play().catch(() => {});
  };

  // 선택한 제품의 모든 스위치 타건음(single·spacebar·stabilizer)을 미리 받아둠 (스위치를 바꿔도 바로 소리 나게)
  useEffect(() => {
    selectedProduct?.switches.forEach((sw) => {
      sw.sounds.filter((s) => KEY_SOUND_TYPES.includes(s.sound_type)).forEach((s) => preloadKeySound(s.sound_url));
    });
  }, [selectedProduct]);

  // long 사운드 재생/정지 (플레이 버튼)
  // isPlayingRef로 체크해야 클로저 문제 없이 정확한 상태 확인 가능
  const toggleLongSound = () => {
    if (!isSoundOn) return;
    if (!selectedSwitch) return;
    const longSound = selectedSwitch.sounds.find((s) => s.sound_type === "long");
    if (!longSound) return;

    if (isPlayingRef.current) {
      // 정지
      longAudioRef.current?.pause();
      longAudioRef.current = null;
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      // 재생
      const audio = new Audio(longSound.sound_url);
      audio.play().catch(() => {});

      // 재생 횟수 집계용 기록 (실패해도 재생엔 영향 없게 에러는 무시)
      if (selectedSwitch.product_switch_id) {
        recordPlayClient(selectedSwitch.product_switch_id).catch(() => {});
      }
      // 재생 끝나면 자동으로 정지 상태로 변경
      audio.onended = () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
      };
      longAudioRef.current = audio;
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
  };

  // 제품/스위치 변경 시 long 사운드 정지
  useEffect(() => {
    return () => {
      if (longAudioRef.current) {
        longAudioRef.current.pause();
        longAudioRef.current.onended = null;
        longAudioRef.current = null;
        isPlayingRef.current = false;
      }
    };
  }, [selectedProduct, selectedSwitchId]);

  // 사운드 토글: OFF로 전환하는 경우 재생 중인 long 사운드도 즉시 정지
  const handleToggleSound = () => {
    setIsSoundOn((prev) => {
      const next = !prev;

      if (!next && longAudioRef.current) {
        longAudioRef.current.pause();
        longAudioRef.current.onended = null;
        longAudioRef.current = null;
        isPlayingRef.current = false;
        setIsPlaying(false);
      }

      return next;
    });
  };

  const addPressedKey = (key: string) => {
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const removePressedKey = (key: string) => {
    setPressedKeys((prev) => {
      setIsInputFocused(true);
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  // 눌린 키 표시를 전부 해제 (keyup이 안 오는 상황 대비)
  const clearPressedKeys = () => {
    setPressedKeys((prev) => (prev.size ? new Set() : prev));
  };

  // 데스크톱: 글자 입력/삭제/한글 조합/선택은 textarea가 알아서 처리하고,
  // 여기선 타건음, 키보드 하이라이트, 포커스 이동, 전체 선택만 처리함
  const handlePressKeyDown = (e: KeyboardEvent) => {
    // Tab은 표준 포커스 이동에 맡김 (탭 문자 입력, 소리, 눌림 표시 없음)
    if (e.key === "Tab") return;

    // 버튼/링크 등을 조작하는 중이면 Enter/Space/방향키/Esc 같은 조작 키는 가로채지 않고,
    // 소리와 눌림 표시도 내지 않음. 영문/숫자 같은 글자 키만 기존처럼 처리함
    const eventTarget = e.target as HTMLElement | null;
    const isControlTarget =
      !!eventTarget &&
      eventTarget !== desktopInputRef.current &&
      !!eventTarget.closest(CONTROL_SELECTOR);
    if (isControlTarget && (e.key.length !== 1 || e.key === " ")) return;

    // Mac은 Cmd를 누른 채 친 키의 keyup이 오지 않아서, Cmd 조합은 하이라이트하지 않음
    if (!e.metaKey) addPressedKey(e.code);

    // 키를 꾹 눌러서 반복될 땐 소리 안 내고 처음 눌렀을 때만 재생 (실제 키보드처럼)
    if (!e.repeat) playSound(e.code);

    const input = desktopInputRef.current;
    if (!input) return;

    // 다른 입력창에서 치는 건 건드리지 않음
    const target = e.target as HTMLElement | null;
    const isOtherField = !!target && target !== input && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
    if (isOtherField) return;

    // Cmd/Ctrl + A: 페이지 전체가 아니라 입력한 텍스트만 선택
    if ((e.metaKey || e.ctrlKey) && e.code === "KeyA") {
      e.preventDefault();
      input.focus();
      input.select();
      return;
    }

    // 그 외 단축키(복사/붙여넣기 등)는 브라우저 기본 동작에 맡김
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    // 입력창 밖에 포커스가 있어도 바로 입력되게 포커스를 옮겨줌
    if (target !== input) input.focus();
  };

  const handlePressKeyUp = (e: KeyboardEvent) => {
    if (e.key === "Meta") {
      clearPressedKeys();
      return;
    }
    removePressedKey(e.code);
  };

  useEffect(() => {
    if (isMobile) return;
    // 키를 누른 채 다른 창/탭으로 가면 keyup이 안 오므로 눌린 키를 초기화
    const handleVisibilityChange = () => {
      if (document.hidden) clearPressedKeys();
    };

    window.addEventListener("keydown", handlePressKeyDown);
    window.addEventListener("keyup", handlePressKeyUp);
    window.addEventListener("blur", clearPressedKeys);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("keydown", handlePressKeyDown);
      window.removeEventListener("keyup", handlePressKeyUp);
      window.removeEventListener("blur", clearPressedKeys);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  });

  const handleVirtualKeyDown = (key: KeyItem) => {
    unlockKeySound();
    setIsInputFocused(true);
    if (!key.code) return;
    addPressedKey(key.code);
    playSound(key.code);

    if (key.code === "Backspace") {
      setTypedText((prev) => prev.slice(0, -1));
      return;
    }
    if (key.code === "Enter" || key.code === "NumpadEnter") {
      setTypedText((prev) => `${prev}\n`);
      return;
    }
    if (key.code === "Tab") {
      setTypedText((prev) => `${prev}\t`);
      return;
    }
    if (key.code === "Space") {
      setTypedText((prev) => `${prev} `);
      return;
    }
    if (key.value) setTypedText((prev) => prev + key.value);
  };

  const handleVirtualKeyUp = (key: KeyItem) => {
    if (!key.code) return;
    removePressedKey(key.code);
  };

  // 입력한 만큼 박스가 같이 늘어나도록 textarea 높이 자동 조절
  useEffect(() => {
    const input = desktopInputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${input.scrollHeight}px`;
  }, [typedText, isMobile]);

  const handleDesktopInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTypedText(e.target.value);
  };

  const handleMobileInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTypedText(e.target.value);
    // 모바일은 window keydown이 안 잡혀서 입력값이 바뀔 때 직접 소리 재생해줌
    playSound(getInputKeyCode(e.nativeEvent));
  };

  const handleDisplayFocus = () => {
    unlockKeySound();
    setIsInputFocused(true);
    if (isMobile) mobileInputRef.current?.focus();
    else desktopInputRef.current?.focus();
  };

  return (
    <Main>
      <Section>
        <DisplayBox onClick={handleDisplayFocus} focused={isMobile && isInputFocused ? 1 : 0}>
          {isMobile ? (
            <>
              <DisplayText hasValue={!!typedText}>
                {typedText || MOBILE_PLACEHOLDER}
                {isInputFocused && <FakeCaret />}
              </DisplayText>
              <HiddenMobileInput ref={mobileInputRef} aria-label={MOBILE_PLACEHOLDER} value={typedText} onChange={handleMobileInputChange} onFocus={() => setIsInputFocused(true)} onBlur={() => setIsInputFocused(false)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
            </>
          ) : (
            <DisplayTextarea ref={desktopInputRef} value={typedText} onChange={handleDesktopInputChange} onFocus={() => setIsInputFocused(true)} onBlur={() => setIsInputFocused(false)} placeholder={DISPLAY_PLACEHOLDER} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
          )}

          <SoundToggleButton
            type="button"
            active={isSoundOn ? 1 : 0}
            onClick={(e) => {
              // 입력창 안에 있는 버튼이라, 눌렀을 때 입력창 클릭(포커스 이동)까지 실행되지 않게 막음
              e.stopPropagation();
              handleToggleSound();
            }}
            aria-pressed={isSoundOn}
            aria-label={isSoundOn ? "사운드 끄기" : "사운드 켜기"}
          >
            <SoundIcon on={isSoundOn} />
            <span>{isSoundOn ? "사운드 ON" : "사운드 OFF"}</span>
          </SoundToggleButton>
        </DisplayBox>

        {!isMobile && (
          <KeyboardWrap>
            <KeyboardInner wide={keyboardLayout === COMPACT_LAYOUT ? 0 : 1} style={{ visibility: isChoosingProduct ? "hidden" : "visible" }}>
              <KeyboardCase style={keyboardColor && getKeyboardColorVars(keyboardColor)}>
                <KeyboardPlate layoutWidth={keyboardLayout.width} layoutHeight={keyboardLayout.height}>
                  {keyboardLayout.decorations.map((decoration, index) => (
                    <Decoration key={index} decoration={decoration} style={getPlacementVars(decoration)} />
                  ))}
                  {keyboardLayout.keys.map((key) => {
                    const isPressed = key.code ? pressedKeys.has(key.code) : false;
                    return (
                      <KeyButton key={key.code} type="button" aria-label={key.label || undefined} active={isPressed ? 1 : 0} kind={getKeyKind(key)} style={getPlacementVars(key)} onMouseDown={() => handleVirtualKeyDown(key)} onMouseUp={() => handleVirtualKeyUp(key)} onMouseLeave={() => handleVirtualKeyUp(key)} onTouchStart={() => handleVirtualKeyDown(key)} onTouchEnd={() => handleVirtualKeyUp(key)} onContextMenu={(e) => e.preventDefault()}>
                        <span className="keycap">
                          <span className="face">
                            <KeyLabels item={key} />
                          </span>
                        </span>
                      </KeyButton>
                    );
                  })}
                </KeyboardPlate>
              </KeyboardCase>
            </KeyboardInner>
          </KeyboardWrap>
        )}

        {/* 왼쪽: 제품명 + 플레이 버튼, 안내·출처, 스위치 / 오른쪽: More (모바일은 세로로 쌓임) */}
        <InfoSection>
          {/* 모바일: 선택한 제품 이미지 (PC·태블릿은 화면 키보드가 있어 표시 안 함) */}
          {isMobile && selectedProduct?.image_url && <SelectedProductImage src={selectedProduct.image_url} alt={selectedProduct.product_name} />}

          <AudioInfo>
            <AudioButton
              type="button"
              onClick={toggleLongSound}
              playing={isPlaying ? 1 : 0}
            >
              {isPlaying ? <PauseSpinIcon /> : <Image className="audio-icon" src={PLAY_ICON} alt="play icon" width={40} height={40} />}
              <AudioTitle>{selectedProduct?.product_name ?? "모델을 선택해주세요"}</AudioTitle>
            </AudioButton>

            <AudioDescription>
              <span>미리 녹음된 타건음을 들으실 수 있습니다.</span>
              {/* 제품 사진·타건음 출처 (출처가 없으면 표시 안 함) */}
              <MainSourceCredit text={selectedProduct?.source_text} />
            </AudioDescription>

            {selectedProduct && selectedProduct.switches.length > 1 && (
              <SwitchPicker>
                {selectedProduct.switches.map((sw) => (
                  <SwitchPickerButton key={sw.switch_id} type="button" active={selectedSwitchId === sw.switch_id ? 1 : 0} onClick={() => setSelectedSwitchId(sw.switch_id)}>
                    {sw.switch_name}
                  </SwitchPickerButton>
                ))}
              </SwitchPicker>
            )}
          </AudioInfo>

          {/* 다른 키보드 목록(바텀시트) 열기 */}
          <InlineMoreWrap ref={inlineMoreRef}>
            <MoreButton variant="inline" onClick={() => setSheetOpen(true)} expanded={isSheetOpen} hidden={inlineMoreVisible === false} />
          </InlineMoreWrap>
        </InfoSection>
      </Section>
    </Main>
  );
}

const Main = styled("main")(() => ({ width: "100%" }));

const Section = styled(Box)(({ theme }) => ({
  width: "100%",
  margin: "0 auto",
  [theme.breakpoints.down("md")]: {},
  [theme.breakpoints.down("sm")]: {},
}));

// 입력창: 왼쪽은 입력한 글자, 오른쪽 위는 사운드 버튼
const DisplayBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== "focused",
})<{ focused?: number }>(({ theme, focused }) => {
  // 입력 중일 때: 테두리처럼 보이는 2px 링 (box-shadow라 레이아웃이 안 움직임)
  const focusedShadow = `0 0 0 2px ${theme.palette.primary.main}, 0 4px 20px ${alpha(theme.palette.primary.main, 0.12)}`;

  return {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "16px",
    borderRadius: "14px",
    background: theme.palette.common.white,
    boxShadow: focused ? focusedShadow : `0 4px 20px ${alpha(theme.palette.primary.main, 0.1)}`,
    cursor: "text",
    transition: "box-shadow .2s ease",

    // 안쪽 사운드 버튼에 포커스가 있을 땐 입력 중으로 보이지 않게, 입력창에 포커스가 있을 때만 표시
    "&:has(textarea:focus)": { boxShadow: focusedShadow },

    [theme.breakpoints.down("sm")]: {
      gap: "4px",
      padding: "12px",
    },
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  };
});

const DisplayText = styled("pre", {
  shouldForwardProp: (prop) => prop !== "hasValue",
})<{ hasValue?: boolean }>(({ theme, hasValue }) => ({
  flex: 1,
  minWidth: 0,
  minHeight: "88px",
  margin: 0,
  padding: "8px 12px 8px 16px",
  whiteSpace: "pre-wrap",
  // 안내 문구는 단어 단위로, 입력한 글자는 칸 끝에서 줄바꿈
  wordBreak: hasValue ? "break-all" : "keep-all",
  fontFamily: "inherit",
  fontSize: "18px",
  lineHeight: 1.6,
  color: hasValue ? theme.palette.text.primary : theme.palette.text.secondary,
}));

// 데스크톱 입력창: 기존 DisplayText와 같은 글자 모양으로 맞춘 진짜 textarea
const DisplayTextarea = styled("textarea")(({ theme }) => ({
  display: "block",
  flex: 1,
  minWidth: 0,
  minHeight: "88px",
  margin: 0,
  padding: "8px 12px 8px 16px",
  border: "none",
  outline: "none",
  resize: "none",
  overflow: "hidden",
  background: "transparent",
  whiteSpace: "pre-wrap",
  wordBreak: "break-all",
  fontFamily: "inherit",
  fontSize: "18px",
  lineHeight: 1.6,
  color: theme.palette.text.primary,
  caretColor: theme.palette.primary.main,
  "&::placeholder": {
    color: theme.palette.text.secondary,
    opacity: 1,
  },
}));

const SoundToggleButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active?: number }>(({ theme, active }) => ({
  display: "inline-flex",
  alignItems: "center",
  flexShrink: 0,
  gap: "6px",
  height: "44px",
  padding: "0 14px",
  borderRadius: "8px",
  border: "none",
  background: active ? theme.palette.secondary.main : theme.palette.background.subtle,
  color: active ? theme.palette.primary.main : theme.palette.text.secondary,
  fontFamily: "inherit",
  fontSize: "14px",
  fontWeight: 600,
  whiteSpace: "nowrap",
  cursor: "pointer",
  transition: "background-color .2s ease, color .2s ease",

  "@media (hover: hover)": {
    "&:hover": { color: theme.palette.primary.main },
  },
}));

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d={on ? "M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" : "M16 9l6 6M22 9l-6 6"} />
    </svg>
  );
}

const FakeCaret = styled("span")(({ theme }) => ({
  display: "inline-block",
  width: "1px",
  height: "1.1em",
  marginLeft: "2px",
  background: theme.palette.primary.main,
  verticalAlign: "text-bottom",
  animation: "blink 1s step-end infinite",
  "@keyframes blink": {
    "0%, 50%": { opacity: 1 },
    "50.01%, 100%": { opacity: 0 },
  },
}));

const KeyboardWrap = styled(Box)(({ theme }) => ({
  width: "100%",
  marginTop: "20px",
  padding: "32px 28px 40px",
  borderRadius: "16px",
  background: theme.palette.background.subtle,
  [theme.breakpoints.down("md")]: { padding: "16px 16px 24px" },
}));

// 넓은 화면에서 키가 옆으로 너무 늘어나지 않게 최대 폭을 두고 가운데에 놓음 (키가 많은 배열은 더 넓게)
// 안쪽 크기는 cqw(이 상자 폭의 1%)로 정해서, 폭이 줄면 키보드 전체가 같은 비율로 작아짐
const KeyboardInner = styled(Box, {
  shouldForwardProp: (prop) => prop !== "wide",
})<{ wide: number }>(({ wide }) => ({
  containerType: "inline-size",
  width: "100%",
  maxWidth: wide ? "1200px" : "1000px",
  margin: "0 auto",
}));

// 케이스: 색은 CSS 변수로 받고, 색이 없는 제품은 여기 적힌 기본 색을 씀
const KeyboardCase = styled(Box)(({ theme }) => {
  const { side, modifier, modifierSide, plate } = theme.palette.keycap;

  return {
    "--case": theme.palette.secondary.main,
    "--case-side": modifierSide,
    "--plate": plate,
    "--letter-top": theme.palette.common.white,
    "--letter-side": side,
    "--letter-text": theme.palette.text.secondary,
    "--modifier-top": modifier,
    "--modifier-side": modifierSide,
    "--modifier-text": theme.palette.text.secondary,
    "--space-top": theme.palette.common.white,
    "--space-side": side,
    "--space-text": theme.palette.text.secondary,
    "--pressed-top": theme.palette.primary.main,
    "--pressed-text": theme.palette.common.white,

    padding: "1.15cqw",
    borderRadius: "1.3cqw",
    background: "var(--case)",
    boxShadow: `0 .5cqw 0 var(--case-side), 0 1.6cqw 2.4cqw -1cqw ${alpha(theme.palette.primary.main, 0.35)}`,
    transition: "background-color .2s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  };
});

// 키 크기에 비례하는 값 (60% 배열에서 1cqw였던 길이를 배열 폭에 맞춰 줄임)
const keySize = (value: number) => `calc(${value}cqw * var(--key-scale))`;

const KEY_PITCH = { x: 6.467, y: 6.3 }; // 60% 배열에서 키 한 칸의 가로·세로 (cqw)

const KeyboardPlate = styled(Box, {
  shouldForwardProp: (prop) => prop !== "layoutWidth" && prop !== "layoutHeight",
})<{ layoutWidth: number; layoutHeight: number }>(({ layoutWidth, layoutHeight }) => ({
  "--key-scale": COMPACT_LAYOUT.width / layoutWidth,
  position: "relative",
  height: `calc(${keySize(KEY_PITCH.y * layoutHeight)} + .7cqw)`,
}));

// 배열 안의 위치와 크기 (단위: 글자 키 하나)
const getPlacementVars = ({ x, y, width = 1, height = 1 }: { x: number; y: number; width?: number; height?: number }) =>
  ({ "--x": x, "--y": y, "--w": width, "--h": height }) as React.CSSProperties;

const placement = {
  position: "absolute",
  left: `calc(${keySize(KEY_PITCH.x)} * var(--x) + .35cqw)`,
  top: `calc(${keySize(KEY_PITCH.y)} * var(--y) + .35cqw)`,
  width: `calc(${keySize(KEY_PITCH.x)} * var(--w))`,
  height: `calc(${keySize(KEY_PITCH.y)} * var(--h))`,
} as const;

// 다이얼, 화면처럼 눌리지 않는 부분 (제품 로고나 화면 내용은 그리지 않음)
const Decoration = styled("span", {
  shouldForwardProp: (prop) => prop !== "decoration",
})<{ decoration: KeyboardDecoration }>(({ theme, decoration }) => {
  const styles = {
    well: { borderRadius: keySize(0.8), background: "var(--plate)" },
    panel: { borderRadius: ".5cqw", background: decoration.color ?? "var(--case)" },
    screen: { borderRadius: ".4cqw", background: theme.palette.common.black, boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, .14)" },
    // 키와 헷갈리지 않게 테두리만 있는 평평한 버튼으로 그림
    button: { borderRadius: keySize(1.1), background: "linear-gradient(160deg, #1D2026, #0B0C0F)", boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, .28)" },
    glass: { borderRadius: ".8cqw", background: theme.palette.common.black, boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, .1)" },
    strip: { borderRadius: ".3cqw", background: "linear-gradient(90deg, #C9A48C, #6E7F8C 45%, #3F7FC0 70%, #8D6CC4)", opacity: 0.55 },
    metalKnob: {
      height: `calc(${keySize(KEY_PITCH.x)} * var(--w))`,
      borderRadius: "50%",
      background: "conic-gradient(from 40deg, #6B7078, #2A2D32, #565B63, #24272B, #6B7078)",
      boxShadow: `0 0 0 ${keySize(0.35)} #D7DAE0`,
    },
    knob: {
      // 가로·세로 한 칸의 길이가 조금 달라서 가로에 맞춰 원으로 만듦
      height: `calc(${keySize(KEY_PITCH.x)} * var(--w))`,
      borderRadius: "50%",
      background: "radial-gradient(circle at 50% 40%, var(--modifier-top) 55%, var(--modifier-side) 58%)",
      boxShadow: `0 ${keySize(0.3)} ${keySize(0.5)} rgba(0, 0, 0, .35)`,
    },
  }[decoration.type];

  return { ...placement, pointerEvents: "none", ...styles };
});

const KeyButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "active" && prop !== "kind",
})<{ active?: number; kind: KeyKind }>(({ active, kind }) => {
  // 누를 땐 바로 바뀜
  const pressed = {
    "& .keycap": { transform: `translateY(${keySize(0.4)})`, transition: "none" },
    "& .face": {
      bottom: keySize(0.75),
      backgroundColor: kind === "space" || kind === "accent" ? "var(--accent-pressed-top, var(--pressed-top))" : "var(--pressed-top)",
      color: "var(--pressed-text)",
      transition: "none",
    },
    "& .face::before": { opacity: 0, transition: "none" },
  };

  return {
    // 키 사이 간격도 버튼에 포함해서, 틈을 눌러도 가까운 키가 눌림
    ...placement,
    boxSizing: "border-box",
    padding: keySize(0.2),
    border: "none",
    background: "transparent",
    fontFamily: "inherit",
    letterSpacing: "inherit",
    cursor: "pointer",
    userSelect: "none",

    // 키캡 옆면
    "& .keycap": {
      position: "relative",
      display: "block",
      height: "100%",
      borderRadius: keySize(0.65),
      background: `var(--${kind}-side)`,
      transition: "transform .12s ease, background-color .2s ease",
    },
    // 키캡 윗면. 뗄 땐 눌림 색이 서서히 사라지게 해서 방금 친 키의 잔상이 남음
    "& .face": {
      position: "absolute",
      inset: `${keySize(0.2)} ${keySize(0.6)} ${keySize(1.05)}`,
      borderRadius: keySize(0.5),
      backgroundColor: `var(--${kind}-top)`,
      color: `var(--${kind}-text)`,
      transition: "background-color .5s ease, color .5s ease",
    },
    // 윗면 양쪽 끝을 살짝 어둡게 해서 오목한 느낌을 줌
    "& .face::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      background: "linear-gradient(90deg, rgba(0, 0, 0, .06), transparent 30%, transparent 72%, rgba(0, 0, 0, .05))",
      transition: "opacity .5s ease",
    },
    "@media (prefers-reduced-motion: reduce)": {
      "& .keycap, & .face, & .face::before": { transition: "none" },
    },

    // 실제 키보드로 누른 키(active)와 마우스로 누른 키(:active)에 같은 모양을 적용
    [active ? "&, &:active" : "&:active"]: pressed,
  };
});

// 키에 적힌 글자: 기능 키는 이름만, 글자 키는 영문 + 한글, 숫자·기호 키는 Shift 기호 + 원래 글자
function KeyLabels({ item }: { item: KeyItem }) {
  const kind = getKeyKind(item);

  if (!item.label || item.code === "Space") return null;
  if (kind !== "letter" || item.label.length > 1) return <KeyLabel position="center">{item.label}</KeyLabel>;

  return (
    <>
      <KeyLabel position="top">{item.shiftLabel ?? item.label}</KeyLabel>
      {item.shiftLabel && <KeyLabel position="bottomLeft">{item.label}</KeyLabel>}
      {item.hangul && <KeyLabel position="bottomRight">{item.hangul}</KeyLabel>}
    </>
  );
}

// 키가 작아져도 읽을 수 있게 글자 크기에 최솟값을 둠
const labelSize = (value: number) => `max(10px, ${keySize(value)})`;

const KEY_LABEL_STYLES = {
  top: { left: keySize(0.6), top: keySize(0.55), fontSize: labelSize(1.45), fontWeight: 600 },
  bottomLeft: { left: keySize(0.6), bottom: keySize(0.45), fontSize: labelSize(1.25), fontWeight: 600 },
  bottomRight: { right: keySize(0.6), bottom: keySize(0.45), fontSize: labelSize(1.2), fontWeight: 500 },
  center: { left: keySize(0.65), top: "50%", transform: "translateY(-50%)", fontSize: labelSize(1.22), fontWeight: 600 },
} as const;

const KeyLabel = styled("span", {
  shouldForwardProp: (prop) => prop !== "position",
})<{ position: keyof typeof KEY_LABEL_STYLES }>(({ position }) => ({
  position: "absolute",
  lineHeight: 1,
  whiteSpace: "nowrap",
  ...KEY_LABEL_STYLES[position],
}));

// 모바일 키보드를 열기 위한 실제 입력칸 (보이는 글자는 DisplayText가 표시)
const HiddenMobileInput = styled("textarea")(() => ({
  position: "absolute",
  opacity: 0,
  pointerEvents: "none",
  width: 1,
  height: 1,
  resize: "none",
}));

const InfoSection = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: "24px",
  marginTop: "28px",

  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    gap: "20px",
  },
}));

const SelectedProductImage = styled("img")(() => ({
  display: "block",
  width: "100%",
  aspectRatio: "4 / 3",
  objectFit: "cover",
  borderRadius: "12px",
}));

const AudioInfo = styled(Box)(() => ({
  flex: 1,
  minWidth: 0,
}));

const AudioButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "playing",
})<{ playing?: number }>(({ theme, playing }) => ({
  position: "relative",
  border: "none",
  background: "transparent",
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  minHeight: "44px",
  padding: 0,
  fontFamily: "inherit",
  textAlign: "left",
  cursor: "pointer",
  // 재생 중엔 제목이 호버할 때와 같은 primary 색으로 유지됨
  color: playing ? theme.palette.primary.main : theme.palette.common.black,
  transition: "color .2s ease",
  "& .audio-icon": { flexShrink: 0, transition: "transform .15s ease" },
  "&:active .audio-icon": { transform: "scale(0.92)" },
  "@media (hover: hover)": {
    "&:hover": { color: theme.palette.primary.main },
    "&:hover .audio-icon": { transform: "scale(1.1)" },
    "&:active .audio-icon": { transform: "scale(0.92)" },
  },
  "@media (prefers-reduced-motion: reduce)": {
    "& .audio-icon": { transition: "none" },
    "&:hover .audio-icon, &:active .audio-icon": { transform: "none" },
  },
}));

// 재생 중 아이콘: 기존 정지 아이콘(public/pauseIcon.svg)과 같은 모양을 인라인으로 그리고
// 바깥 원(점 포함)만 천천히 돌려서 재생 중임을 표시함. 가운데 정지 표시(❚❚)는 그대로 둠
const PAUSE_ICON_BARS =
  "M10.4997 17.4997H12.833V10.4997H10.4997V17.4997ZM15.1663 17.4997H17.4997V10.4997H15.1663V17.4997Z";
const PAUSE_ICON_RING =
  "M9.44968 24.7476C8.03023 24.1351 6.79551 23.3038 5.74551 22.2538C4.69551 21.2038 3.86426 19.9691 3.25176 18.5497C2.63926 17.1302 2.33301 15.6136 2.33301 13.9997C2.33301 13.1636 2.42051 12.342 2.59551 11.5351C2.77051 10.7281 3.02329 9.94551 3.35384 9.18717L5.16217 10.9955C5.00662 11.5011 4.88509 12.0018 4.79759 12.4976C4.71009 12.9934 4.66634 13.4941 4.66634 13.9997C4.66634 16.6052 5.57051 18.8122 7.37884 20.6205C9.18718 22.4288 11.3941 23.333 13.9997 23.333C16.6052 23.333 18.8122 22.4288 20.6205 20.6205C22.4288 18.8122 23.333 16.6052 23.333 13.9997C23.333 11.3941 22.4288 9.18718 20.6205 7.37884C18.8122 5.57051 16.6052 4.66634 13.9997 4.66634C13.4747 4.66634 12.9643 4.71009 12.4684 4.79759C11.9726 4.88509 11.4816 5.00662 10.9955 5.16217L9.21634 3.38301C9.99412 3.03301 10.7719 2.77051 11.5497 2.59551C12.3275 2.42051 13.1441 2.33301 13.9997 2.33301C15.6136 2.33301 17.1302 2.63926 18.5497 3.25176C19.9691 3.86426 21.2038 4.69551 22.2538 5.74551C23.3038 6.79551 24.1351 8.03023 24.7476 9.44968C25.3601 10.8691 25.6663 12.3858 25.6663 13.9997C25.6663 15.6136 25.3601 17.1302 24.7476 18.5497C24.1351 19.9691 23.3038 21.2038 22.2538 22.2538C21.2038 23.3038 19.9691 24.1351 18.5497 24.7476C17.1302 25.3601 15.6136 25.6663 13.9997 25.6663C12.3858 25.6663 10.8691 25.3601 9.44968 24.7476ZM5.17676 7.65592C4.83648 7.31565 4.66634 6.90245 4.66634 6.41634C4.66634 5.93023 4.83648 5.51704 5.17676 5.17676C5.51704 4.83648 5.93023 4.66634 6.41634 4.66634C6.90245 4.66634 7.31565 4.83648 7.65592 5.17676C7.9962 5.51704 8.16634 5.93023 8.16634 6.41634C8.16634 6.90245 7.9962 7.31565 7.65592 7.65592C7.31565 7.9962 6.90245 8.16634 6.41634 8.16634C5.93023 8.16634 5.51704 7.9962 5.17676 7.65592Z";

function PauseSpinIcon() {
  return (
    <SpinIcon className="audio-icon" width={40} height={40} viewBox="0 0 28 28" role="img" aria-label="pause icon">
      <g className="ring">
        <path d={PAUSE_ICON_RING} fill="currentColor" />
      </g>
      <path d={PAUSE_ICON_BARS} fill="currentColor" />
    </SpinIcon>
  );
}

const SpinIcon = styled("svg")(() => ({
  "& .ring": {
    transformOrigin: "14px 14px",
    animation: "pauseRingSpin 2s linear infinite",
  },
  "@keyframes pauseRingSpin": {
    from: { transform: "rotate(0deg)" },
    to: { transform: "rotate(360deg)" },
  },
  // 모션 줄이기 설정에서는 회전하지 않음
  "@media (prefers-reduced-motion: reduce)": {
    "& .ring": { animation: "none" },
  },
}));

const AudioTitle = styled("span")(() => ({
  fontSize: "30px",
  fontWeight: 700,
  lineHeight: 1.3,
  letterSpacing: "-0.02em",
}));

// 안내 문구와 출처를 한 줄에 두고, 좁으면 아래로 내려감
const AudioDescription = styled(Box)(({ theme }) => ({
  marginTop: "8px",
  display: "flex",
  flexWrap: "wrap",
  gap: "2px 24px",
  fontSize: "16px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
}));

const MainSourceCredit = styled(SourceCredit)(({ theme }) => ({
  justifyContent: "flex-start",
  fontSize: "14px",
  lineHeight: "26px",
  textAlign: "left",

  // 구분선(|)
  "& > [aria-hidden]": { color: theme.palette.grey[500] },
}));

const InlineMoreWrap = styled(Box)(() => ({
  flexShrink: 0,
}));

const SwitchPicker = styled(Box)(() => ({
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  marginTop: "14px",
}));

const SwitchPickerButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active?: number }>(({ theme, active }) => ({
  minHeight: "44px",
  border: `1px solid ${active ? theme.palette.primary.main : theme.palette.grey[600]}`,
  borderRadius: "8px",
  padding: "0 16px",
  fontFamily: "inherit",
  fontSize: "15px",
  fontWeight: 600,
  color: active ? theme.palette.common.white : theme.palette.text.primary,
  backgroundColor: active ? theme.palette.primary.main : theme.palette.background.default,
  cursor: "pointer",
  transition: "all .2s ease",

  // 선택되는 순간 한 번 살짝 튀는 효과 (active가 되면 자동으로 재생됨)
  animation: active ? "switchPickerPop .2s ease-out" : "none",
  "@keyframes switchPickerPop": {
    "0%": { transform: "scale(1)" },
    "50%": { transform: "scale(1.05)" },
    "100%": { transform: "scale(1)" },
  },

  // 호버는 마우스 환경에서만 (모바일에서 눌린 뒤 호버가 남는 문제 방지)
  "@media (hover: hover)": {
    "&:hover": {
      borderColor: theme.palette.primary.main,
      ...(active
        ? {}
        : {
            backgroundColor: theme.palette.secondary.main,
            color: theme.palette.primary.main,
          }),
    },
  },

  "&:active": {
    transform: "scale(0.97)",
  },

  "@media (prefers-reduced-motion: reduce)": {
    animation: "none",
    transition: "none",
    "&:active": { transform: "none" },
  },
}));
