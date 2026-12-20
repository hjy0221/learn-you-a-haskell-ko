# Learn You a Haskell for Great Good! 한국어 번역 프로젝트

**[한국어 교재 웹사이트에서 읽기 (GitHub Pages)](https://hjy0221.github.io/learn-you-a-haskell-ko/chapters.html)**

> 번역 완료: 전체 1~14장 및 FAQ의 AI 초벌 한국어 번역을 완료했습니다. 전문 감수 전이며 오역이 있을 수 있습니다.

- 원저자: Miran Lipovača
- 원본: [Learn You a Haskell — 커뮤니티 판](https://github.com/learnyouahaskell/learnyouahaskell.github.io)
- 기준 커밋: [07fb8cb](https://github.com/learnyouahaskell/learnyouahaskell.github.io/commit/07fb8cbfcc57630ed0dcb1256a87da0c36fc1331) (2026-12-20 원본 최신 커밋; FAQ와 README의 다국어 번역 안내 반영)
- 변경 사항: 한국어 번역 (AI 초벌 번역, 감수 전), 한국어 번역 상태 안내
- 라이선스: [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). 원저자 및 커뮤니티 기여자의 저작권을 존중하며 비상업적 이용 및 동일 조건 변경 허락을 준수합니다.
- 원본 저자 및 커뮤니티와 별개의 비공식 번역입니다.

## 번역 현황

- [x] [1. 소개](source_md/introduction.md)
- [x] [2. 시작하기](source_md/starting-out.md)
- [x] [3. 타입과 타입 클래스](source_md/types-and-typeclasses.md)
- [x] [4. 함수의 문법](source_md/syntax-in-functions.md)
- [x] [5. 재귀](source_md/recursion.md)
- [x] [6. 고차 함수](source_md/higher-order-functions.md)
- [x] [7. 모듈](source_md/modules.md)
- [x] [8. 직접 만드는 타입과 타입 클래스](source_md/making-our-own-types-and-typeclasses.md)
- [x] [9. 입출력](source_md/input-and-output.md)
- [x] [10. 함수형 문제 해결](source_md/functionally-solving-problems.md)
- [x] [11. 펑터, 애플리케이티브 펑터와 모노이드](source_md/functors-applicative-functors-and-monoids.md)
- [x] [12. 모나드 한 줌](source_md/a-fistful-of-monads.md)
- [x] [13. 모나드 조금 더](source_md/for-a-few-monads-more.md)
- [x] [14. 지퍼](source_md/zippers.md)
- [x] [FAQ](source_md/faq.md)

## 1차 검토 결과

- 원본 기준 전체 14장 및 FAQ의 본문 단락 수, 제목 구조, 명시적 앵커와 코드 블록 972개를 대조했습니다.
- 이미지 파일은 원본 그대로 유지하고 영문 대체 텍스트 및 일부 영문 링크 문구를 한국어로 정리했습니다.
- 13장의 폴드 절로 향하는 상대 경로를 GitHub Pages 프로젝트 경로에 맞춰 수정했습니다.
- 한국어 페이지의 언어 속성 및 목차 안내를 수정했습니다. 본문은 AI 초벌 번역으로, 모든 문장의 의미와 기술적 정확성을 전문가가 감수한 판본은 아닙니다.

- 다른 언어 번역 목록은 [FAQ](https://hjy0221.github.io/learn-you-a-haskell-ko/faq.html#is-this-book-available-in-other-languages)에서 볼 수 있습니다.

## 로컬 빌드 (M1 MacBook)

[GHCup](https://www.haskell.org/ghcup/)으로 GHC와 Cabal을 설치한 뒤 다음 명령을 실행합니다.

```bash
cabal update
cabal run site -- build
cabal run site -- watch
```

브라우저에서 http://localhost:8000 을 열면 됩니다. 빌드 결과는 `_site/`에 생성됩니다.

---

아래는 원본 프로젝트 안내입니다.

[![Website shields.io](https://img.shields.io/website-up-down-green-red/http/shields.io.svg)](https://learnyouahaskell.github.io/)
[![pages-build-deployment](https://github.com/learnyouahaskell/learnyouahaskell.github.io/actions/workflows/pages/pages-build-deployment/badge.svg?branch=main)](https://github.com/learnyouahaskell/learnyouahaskell.github.io/actions/workflows/pages/pages-build-deployment)

**maintainers:** [Stanislav Modrak](https://github.com/smith558), [Artem Pelenitsyn](https://github.com/ulysses4ever), [Pier-Luc Caron St-Pierre](https://github.com/pierluc-codes); to become a maintainer ask in [discussions](https://github.com/learnyouahaskell/learnyouahaskell.github.io/discussions) 🙂

# Learn You a Haskell: A community version

Hey yo! [learnyouahaskell.github.io](https://learnyouahaskell.github.io/) is an **open-source** fork of the original **Learn You a Haskell** (**LYAH** for short) guide for Haskell by Miran Lipovača, "the funkiest way to learn Haskell, the best functional programming language around". This guide is meant for people who have programmed already, but have yet to try functional programming.

**Now, why did I create this fork?** ("fork" means a copy of an original which may be modified or extended)
Well, I began learning Haskell in 2021 at my undergrad studies and quickly came across LYAH ([link for original](https://web.archive.org/web/20251123094006/https://learnyouahaskell.com/)). I immediately fell in love and followed it to supplement my journey of learning Haskell.

However, I quickly realised some parts are slowly becoming outdated as Haskell continues to evolve. That is why, with the author's blessing, I decided to create this open-source fork to enable the Haskell community to participate in preserving and maintaining this awesome resource for the future times.

Anyone is invited to **contribute** by either opening a pull request (preferred) or opening a content edit request (in the pipeline, open soon!) for proposed changes.

The whole thing is completely free to read online, but the original is also available in print and we encourage you to buy a copy!

*This is still a work in progress. Happy for any suggestions or feedback!*

## Translations

Readers have translated the book into other languages: see the list in the [FAQ](https://learnyouahaskell.github.io/faq.html#is-this-book-available-in-other-languages).
Made a translation of your own? Tell us about it in the [discussions](https://github.com/learnyouahaskell/learnyouahaskell.github.io/discussions) and we'll add it to the list.

## TODOs:
- [ ] refactor web code
- [ ] make UI more modern (whilst retaining as much of the original "feel" as possible)
- [x] make content pages mobile-friendly (*still needs work)
- [x] make index page mobile-friendly
- [x] prepare "content edit request" interface on GitHub
- [ ] add exercises
- [ ] update content (just overall, the outdated parts)

For some of these points, there are more focused issues on GitHub.

Don't forget to star the GitHub repository if you like it! 🙂

## Discussion
Discuss the ideas with the community.

* GitHub - Please feel free to use the "Discussions" GitHub space (https://github.com/learnyouahaskell/learnyouahaskell.github.io/discussions)
* Reddit - https://www.reddit.com/r/haskell/comments/sogi3s/learn_you_a_haskell_a_community_version/
* Haskell Discourse - https://discourse.haskell.org/t/learn-you-a-haskell-a-community-version/4056

## Contributing

We are happy to get your contributions!
For the most part, you can simply edit Markdown files and open a PR with the edits.
If you want to preview the changes locally, you need to build the site as discussed below.

### Building the site

The site is built using [Hakyll](https://jaspervdj.be/hakyll/), a static site generator in the form of a Haskell library.
With Hakyll, you first build a Haskell application `site`, and then run it to generate HTML for the website (some workflows combine these steps; notably, `cabal run`).
You can build the application in two ways common for Haskell software: with `cabal` (standard, slow first build) or `nix` (advanced, fast first build).
Both of them rely on the same Haskell package description (the `.cabal` file), so they should produce the same result.

#### Option 1: Using Cabal

You will need the Haskell toolchain, GHC and Cabal, installed (e.g. via [GHCup][ghcup]).
After that you can use `cabal` to build the website as follows:

[ghcup]: https://www.haskell.org/ghcup/

```bash
# Update package list (first time only)
cabal update

# Build and run the site generator
cabal run site -- build

# Preview the site locally (optional)
cabal run site -- watch
# Then visit http://localhost:8000
```

A variation of these commands is used in the `Makefile`: run `make` to generate the website.

#### Option 2: Using Nix

[Nix][nix] is less straightforward to obtain usually, so it's not recommended for newcomers.
Nix provides pre-compiled binary packages for all dependencies, which significantly speeds up the first build.
This is what we use in our GitHub CI for expediency.

[nix]: https://nixos.org/

```bash
# Build the site application binary with Nix
nix-build

# Run the site generator to build the site
result/bin/site build

# Preview the site locally (optional)
result/bin/site watch
# Then visit http://localhost:8000
```

Alternatively, you can use the `Makefile`:
```bash
# Build the binary and generate the site
make nix-site
```

### Build results

No matter how you build the site, it will end up in the `_site/` directory.

## Licence
This domain and repository is in no way affiliated with Miran Lipovača (the original author) and is being extended and modified with his permission as per the licence the original work was released under ([Creative Commons Attribution-Noncommercial-ShareAlike 3.0 Unported License](http://creativecommons.org/licenses/by-nc-sa/3.0/)) as well as his literal statement encouraging modifications to be made ([FAQ](https://web.archive.org/web/20250126151541/http://learnyouahaskell.com/faq)).

##
This work is licensed under a [Creative Commons Attribution-Noncommercial-ShareAlike 3.0 Unported License](http://creativecommons.org/licenses/by-nc-sa/3.0/).
