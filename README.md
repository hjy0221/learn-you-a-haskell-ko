# Learn You a Haskell for Great Good! 한국어판

Miran Lipovača의 함수형 프로그래밍 입문서 **Learn You a Haskell for Great Good!** 커뮤니티 판을 한국어로 번역한 비공식 프로젝트입니다. 프로그래밍 경험은 있지만 Haskell과 함수형 프로그래밍이 처음인 독자를 대상으로 합니다.

**[온라인 교재 읽기](https://hjy0221.github.io/learn-you-a-haskell-ko/chapters.html)** · [FAQ](https://hjy0221.github.io/learn-you-a-haskell-ko/faq.html) · [영어 원문](https://learnyouahaskell.github.io/)

## 목차

- [1. 소개](source_md/introduction.md)
- [2. 시작하기](source_md/starting-out.md)
- [3. 타입과 타입 클래스](source_md/types-and-typeclasses.md)
- [4. 함수의 문법](source_md/syntax-in-functions.md)
- [5. 재귀](source_md/recursion.md)
- [6. 고차 함수](source_md/higher-order-functions.md)
- [7. 모듈](source_md/modules.md)
- [8. 직접 만드는 타입과 타입 클래스](source_md/making-our-own-types-and-typeclasses.md)
- [9. 입출력](source_md/input-and-output.md)
- [10. 함수형 문제 해결](source_md/functionally-solving-problems.md)
- [11. 펑터, 애플리케이티브 펑터와 모노이드](source_md/functors-applicative-functors-and-monoids.md)
- [12. 모나드 한 줌](source_md/a-fistful-of-monads.md)
- [13. 모나드 조금 더](source_md/for-a-few-monads-more.md)
- [14. 지퍼](source_md/zippers.md)
- [FAQ](source_md/faq.md)

## 번역 현황

**14/14장 및 FAQ 번역 완료.**

- AI를 활용한 초벌 번역 및 1차 검토를 완료했습니다. 전문 감수 전이므로 오역이 있을 수 있습니다.
- 원본의 Haskell 예제 코드, 이미지, Markdown 구조 및 Hakyll 빌드 시스템을 유지합니다.
- 번역 기준: 원본 커뮤니티 판 커밋 [`07fb8cb`](https://github.com/learnyouahaskell/learnyouahaskell.github.io/commit/07fb8cbfcc57630ed0dcb1256a87da0c36fc1331).

## 기여하기

오역, 용어 불일치, 오탈자 또는 링크 오류를 발견하면 [이슈](https://github.com/hjy0221/learn-you-a-haskell-ko/issues)에 제보하거나 [Pull Request](https://github.com/hjy0221/learn-you-a-haskell-ko/pulls)를 보내 주세요. 번역 원고는 `source_md/`에 있습니다.

### 로컬 빌드

[GHCup](https://www.haskell.org/ghcup/)으로 GHC와 Cabal을 설치한 뒤 저장소에서 실행합니다. 사이트는 [Hakyll](https://jaspervdj.be/hakyll/)로 생성됩니다.

```bash
cabal update
cabal run site -- build
cabal run site -- watch
```

빌드 결과는 `_site/`에 생성되며, 미리보기는 http://localhost:8000 에서 볼 수 있습니다.

## 원작 및 라이선스

- 원저자: **Miran Lipovača**
- 원작: [Learn You a Haskell for Great Good!](https://web.archive.org/web/20251123094006/https://learnyouahaskell.com/)
- 번역 원본: [Learn You a Haskell 커뮤니티 판](https://github.com/learnyouahaskell/learnyouahaskell.github.io) ([영어 교재](https://learnyouahaskell.github.io/))
- 원본 커뮤니티 유지관리자: [Stanislav Modrak](https://github.com/smith558), [Artem Pelenitsyn](https://github.com/ulysses4ever), [Pier-Luc Caron St-Pierre](https://github.com/pierluc-codes) 및 [커뮤니티 기여자](https://github.com/learnyouahaskell/learnyouahaskell.github.io/graphs/contributors)

이 한국어판은 원작과 원본 커뮤니티의 공식 번역판이 아니며, 원본을 한국어로 번역하고 일부 안내 문구 및 링크를 수정한 파생 저작물입니다.

본 저작물은 [Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported (CC BY-NC-SA 3.0)](https://creativecommons.org/licenses/by-nc-sa/3.0/)에 따라 배포됩니다. 원저자와 기여자를 표시하고, 변경 사항을 명시하며, 비상업적 목적으로 동일 라이선스에 따라 공유·변경할 수 있습니다.
