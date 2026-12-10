# 레시피 완성 사진

`data/recipes.js`의 레시피에 `image: 'images/recipes/파일명.jpg'`가 있으면 카드와 상세 화면에 사진이 보입니다.
파일이 없으면 사진 칸이 숨겨지고 이모지만 보이므로, 사진을 넣지 않아도 앱은 정상 동작합니다.

## 사진을 넣는 방법

1. 사진을 가로가 긴 비율(4:3 또는 16:9)로 준비하고, 용량은 300KB 이하로 줄여 주세요.
2. 아래 파일 이름으로 이 폴더에 넣으면 바로 연결됩니다.
3. **저작권**: 직접 찍은 사진, 또는 상업적 이용·수정이 허락된 무료 사진(예: Unsplash, Pixabay, 위키미디어 공용의 CC0·CC BY)만 써 주세요. CC BY 사진은 아래 표에 출처를 적어 주세요.

| 레시피 | 파일 이름 | 사진 출처 |
| --- | --- | --- |
| 계란말이 | gyeranmari.jpg | |
| 김치볶음밥 | kimchi-bokkeumbap.jpg | |
| 된장찌개 | doenjang-jjigae.jpg | |
| 소고기 등심구이 | deungsim-gui.jpg | |
| 소고기뭇국 | sogogi-mutguk.jpg | |
| 오이무침 | oi-muchim.jpg | |
| 제육 덮밥 | jeyuk-deopbap.jpg | |
| 김치찌개 | kimchi-jjigae.jpg | |
| 떡볶이 | tteokbokki.jpg | |
| 카레라이스 | curry-rice.jpg | |

다른 레시피에 사진을 넣으려면 `data/recipes.js`에서 그 레시피에 `image: 'images/recipes/새파일.jpg',`를 추가하세요.
