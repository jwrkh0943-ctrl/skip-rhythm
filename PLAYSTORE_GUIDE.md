# Skip Rhythm (물수제비 리듬) — Google Play Store 출시 가이드

## 1. 포함 구성
- `www/`: 60fps HTML5 Canvas 리듬 물수제비 게임 (5단계 실시간 풍경 전환, 3대 업그레이드, 5종 돌멩이 스킨, Web Audio 자체 합성 사운드, PWA 지원)
- `capacitor.config.json` & `package.json`: Android 앱(`com.kihyun.skiprhythm`) 패키징 설정
- `.github/workflows/build-android.yml`: GitHub Actions에서 자동으로 Android Debug APK 빌드

## 2. APK 바로 받아서 안드로이드 폰에 설치하기
1. GitHub 저장소 상단 **Actions** 탭 → **Build Android APK** → **Run workflow** 클릭
2. 완료 후 Artifacts에서 `skip-rhythm-debug-apk` 다운로드 및 폰에 설치

## 3. Google Play Store 정식 출시(.aab) 단계
1. Google Play Console 개발자 계정 등록 (1회 $25)
2. 로컬 PC(또는 Android Studio)에서:
   ```bash
   npm install
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
3. Android Studio 상단 메뉴 **Build > Generate Signed Bundle / APK > Android App Bundle (.aab)** 생성 및 서명 키(keystore) 보관
4. Play Console에서 앱 생성 후 `.aab` 업로드, `www/icon-512.png` (512×512) 아이콘 등록 및 스토어 등록정보 입력 후 심사 제출
5. (선택) 수익화: `@capacitor-community/admob` 플러그인 추가 후 하단 배너 및 결과창 전면/보상형 광고(진주 2배 받기) 연결
