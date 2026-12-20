---
chapter: 9
title: "입출력"
---

![poor dog](assets/images/input-and-output/dognap.png){.right width=261 height=382}

하스켈은 순수 함수형 언어라고 이야기했습니다.
명령형 언어에서는 보통 컴퓨터에 실행할 일련의 단계를 전달하여 작업을 처리하는 반면, 함수형 프로그래밍에서는 무엇이 무엇인지 정의하는 데 더 집중합니다.
하스켈에서 함수는 변수의 내용을 바꾸는 것처럼 어떤 상태를 변경할 수 없습니다(함수가 상태를 변경한다면 *부수 효과*가 있다고 말합니다).
하스켈에서 함수가 할 수 있는 일은 전달받은 매개변수를 바탕으로 결과를 반환하는 것뿐입니다.
같은 매개변수로 함수를 두 번 호출하면 같은 결과를 반환해야 합니다.
명령형 프로그래밍에 익숙하다면 조금 제한적으로 보이겠지만, 실제로는 매우 멋진 특성이라는 것을 이미 확인했습니다.
명령형 언어에서는 단순히 숫자를 계산해야 하는 함수가 그 계산을 하면서 집을 불태우거나 반려견을 납치하거나 감자로 자동차를 긁지 않는다고 보장할 수 없습니다.
예를 들어 이진 탐색 트리를 만들 때 기존 트리를 제자리에서 수정하여 원소를 삽입하지 않았습니다.
이진 탐색 트리에 원소를 삽입하는 함수는 기존 트리를 변경할 수 없으므로 실제로 새 트리를 반환했습니다.

함수가 상태를 변경할 수 없으면 프로그램을 추론하기 쉬워 좋지만 한 가지 문제가 있습니다.
함수가 세상의 어떤 것도 바꿀 수 없다면 계산 결과를 어떻게 우리에게 알려 줄까요?
계산한 내용을 알려 주려면 출력 장치(보통 화면)의 상태를 변경해야 합니다. 그러면 화면에서 방출된 광자가 우리 뇌로 이동하여 우리의 정신 상태를 바꾸게 됩니다.

절망하지 마세요. 아직 모든 것을 잃은 것은 아닙니다.
하스켈에는 부수 효과를 가진 함수를 다루는 아주 영리한 체계가 있습니다. 프로그램의 순수한 부분과 키보드나 화면과 통신하는 등의 궂은일을 처리하는 비순수한 부분을 깔끔하게 분리합니다.
이 두 부분을 분리하면 순수 프로그램에 대해 여전히 추론할 수 있고 지연 평가, 견고성, 모듈성 등 순수성이 제공하는 이점을 누리면서 외부 세계와 효율적으로 통신할 수 있습니다.

## 안녕, 세상! {#hello-world}

![HELLO!](assets/images/input-and-output/helloworld.png){.left width=223 height=179}

지금까지는 함수를 시험해 보고 사용해 보기 위해 항상 GHCi에 불러왔습니다.
표준 라이브러리 함수도 그런 방식으로 탐색했습니다.
하지만 이제 여덟 장쯤 지나 마침내 첫 번째 *실제* 하스켈 프로그램을 작성할 것입니다!
좋아요!
물론 오랜 전통인 `"hello, world"`부터 시작하겠습니다.

::: {.hintbox}
**잠깐!**
이번 장에서는 하스켈을 배우는 데 유닉스 계열 환경을 사용한다고 가정하겠습니다.
윈도우를 사용하고 있다면 윈도우에서 리눅스와 비슷한 환경을 제공하는 [Cygwin](https://www.cygwin.com/)을 다운로드하는 것을 추천합니다. 바로 필요한 환경이죠.
:::

우선 좋아하는 텍스트 편집기에 다음 내용을 입력하세요.

```{.haskell:hs}
main = putStrLn "hello, world"
```

방금 `main`이라는 이름을 정의했고 그 안에서 `putStrLn`라는 함수를 매개변수 `"hello, world"`으로 호출했습니다.
아주 평범해 보이지만 잠시 후 알게 되듯 그렇지 않습니다.
파일을 `helloworld.hs`로 저장하세요.

이제 지금까지 한 번도 해 보지 않은 일을 하겠습니다.
실제로 프로그램을 컴파일할 것입니다!
정말 신납니다!
터미널을 열고 `helloworld.hs`가 있는 디렉터리로 이동해 다음 명령을 실행하세요.

```{.plain}
$ ghc --make helloworld
[1 of 1] Compiling Main             ( helloworld.hs, helloworld.o )
Linking helloworld ...
```

좋습니다!
운이 좋다면 이와 비슷한 결과를 얻었을 것입니다. 이제 `./helloworld`을 실행해 프로그램을 실행할 수 있습니다.

```{.haskell:hs}
$ ./helloworld
hello, world
```

이렇게 터미널에 무언가를 출력하는 첫 번째 컴파일된 프로그램을 작성했습니다.
정말 대단하게 지루하네요!

우리가 작성한 내용을 살펴봅시다.
먼저 `putStrLn` 함수의 타입을 알아보겠습니다.

```{.haskell:hs}
ghci> :t putStrLn
putStrLn :: String -> IO ()
ghci> :t putStrLn "hello, world"
putStrLn "hello, world" :: IO ()
```

`putStrLn`의 타입은 다음과 같이 읽을 수 있습니다. `putStrLn`은 문자열을 받아 결과 타입이 `()`(빈 튜플이며 `unit`이라고도 함)인 **I/O 동작**을 반환합니다.
I/O 동작은 실행되면 부수 효과가 있는 어떤 작업(보통 입력을 읽거나 화면에 무언가를 출력하는 작업)을 수행하며, 내부에 어떤 반환값도 담고 있습니다.
터미널에 문자열을 출력하는 작업에는 딱히 의미 있는 반환값이 없으므로 더미 값 `()`을 사용합니다.

::: {.hintbox}
빈 튜플은 `()` 값이며 타입도 `()`입니다.
:::

그렇다면 I/O 동작은 언제 수행될까요?
이때 `main`이 등장합니다.
I/O 동작에 `main`이라는 이름을 붙인 다음 프로그램을 실행하면 해당 동작이 수행됩니다.

프로그램 전체가 하나의 I/O 동작으로만 이루어진다면 제약이 많은 것처럼 보입니다.
그래서 `do` 문법을 사용해 여러 I/O 동작을 하나로 합칠 수 있습니다.
다음 예제를 보세요.

```{.haskell:hs}
main = do
    putStrLn "Hello, what's your name?"
    name <- getLine
    putStrLn ("Hey " ++ name ++ ", you rock!")
```

아하, 흥미로운 새 문법입니다!
명령형 프로그램과 매우 비슷하게 읽히네요.
컴파일해서 실행하면 아마 예상대로 동작할 것입니다.
`do`를 쓰고 명령형 프로그램에서처럼 일련의 단계들을 나열했다는 점에 주목하세요.
각 단계는 I/O 동작입니다.
`do` 문법으로 동작들을 묶어 하나의 I/O 동작으로 합쳤습니다.
그 결과 동작의 타입은 `IO ()`입니다. 내부 마지막 I/O 동작의 타입이 그렇기 때문입니다.

따라서 `main`은 항상 <code>main :: IO *something*</code> 형태의 타입 시그니처를 가지며, 여기서 <code>*something*</code>은 어떤 구체 타입입니다.
관례상 일반적으로 `main`의 타입 선언은 생략합니다.

아직 만나지 못한 흥미로운 것은 세 번째 줄인 `name <- getLine`입니다.
입력에서 한 줄을 읽어 `name`이라는 변수에 저장하는 것처럼 보입니다.
실제로 그럴까요?
`getLine`의 타입을 살펴봅시다.

```{.haskell:hs}
ghci> :t getLine
getLine :: IO String
```

![luggage](assets/images/input-and-output/luggage.png){.left width=204 height=200}

아하, 알겠습니다.
`getLine`은 결과 타입이 `String`인 I/O 동작입니다.
사용자가 터미널에 무언가를 입력하기를 기다렸다가 그 내용을 문자열로 나타내므로 자연스럽습니다.
그렇다면 `name <- getLine`은 무엇일까요?
이 코드는 **I/O 동작 `getLine`을 수행한 다음 결과값을 `name`에 바인딩하라**고 읽을 수 있습니다.
`getLine`의 타입이 `IO String`이므로 `name`의 타입은 `String`입니다.
I/O 동작은 작은 발이 달린 상자라고 생각해도 됩니다. 상자가 현실 세계로 나가 무언가를 수행하고(벽에 낙서하는 일처럼) 데이터를 가지고 돌아올 수도 있습니다.
데이터를 가져오고 나면 상자를 열고 내부 데이터를 꺼낼 방법은 `<-` 구문을 사용하는 것입니다.
I/O 동작에서 데이터를 꺼내려면 다른 I/O 동작 내부에 있어야 합니다.
하스켈은 이런 방식으로 코드의 순수한 부분과 비순수한 부분을 깔끔하게 분리합니다.
`getLine`은 두 번 수행할 때 결과값이 같다고 보장할 수 없으므로 어떤 의미에서는 비순수합니다.
그래서 `IO` 타입 생성자로 일종의 *표식*을 붙이고 I/O 코드 안에서만 데이터를 꺼낼 수 있도록 합니다.
I/O 코드 자체에도 그 표식이 붙으므로 표식이 붙은 I/O 데이터에 의존하는 모든 계산 결과에도 그 표식이 붙게 됩니다.

*표식*이 붙었다고 해서 I/O 동작에 들어 있는 결과를 순수 코드에서 다시는 사용할 수 없다는 뜻은 아닙니다.
I/O 동작 안에서 데이터를 이름에 바인딩할 때는 일시적으로 그 표식이 없는 형태로 다룹니다.
`name <- getLine`을 실행하면 `name`은 상자 안의 값을 나타내므로 그냥 일반 문자열입니다.
예를 들어 이름(일반 문자열)을 매개변수로 받아 이름에 따라 운세와 인생의 미래를 알려 주는 아주 복잡한 함수를 만들 수 있습니다.
다음과 같이 할 수 있습니다.

```{.haskell:hs}
main = do
    putStrLn "Hello, what's your name?"
    name <- getLine
    putStrLn $ "Read this carefully, because this is your future: " ++ tellFortune name
```

`tellFortune`(또는 `name`을 전달받는 함수들)는 I/O에 관해 전혀 알 필요가 없습니다. 그냥 일반적인 `String -> String` 함수일 뿐입니다!

다음 코드를 살펴보세요.
유효한 코드일까요?

```{.haskell:hs}
nameTag = "Hello, my name is " ++ getLine
```

아니라고 답했다면 쿠키를 하나 드세요.
그렇다고 답했다면 용암 한 그릇을 마시세요.
농담입니다. 그러면 안 됩니다!
이 코드가 동작하지 않는 이유는 `++`의 매개변수 둘 다 같은 타입의 원소들을 담은 리스트여야 하기 때문입니다.
왼쪽 매개변수의 타입은 `String`(또는 `[Char]`)이지만 `getLine`의 타입은 `IO String`입니다.
문자열과 I/O 동작을 연결할 수는 없습니다.
먼저 I/O 동작에서 결과를 꺼내 `String` 타입의 값을 얻어야 합니다. 다른 I/O 동작 안에서 `name <- getLine`처럼 작성하는 것이 그 방법입니다.
비순수한 데이터를 다루려면 비순수한 환경에서 처리해야 합니다.
이처럼 비순수성의 표식은 전염병처럼 퍼지므로 코드에서 I/O 부분을 가능한 한 작게 유지하는 것이 좋습니다.

수행되는 모든 I/O 동작은 결과를 내부에 품고 있습니다.
그래서 이전 예제 프로그램을 다음과 같이 작성할 수도 있었습니다.

```{.haskell:hs}
main = do
    foo <- putStrLn "Hello, what's your name?"
    name <- getLine
    putStrLn ("Hey " ++ name ++ ", you rock!")
```

하지만 `foo`의 값은 그냥 `()`이므로 그렇게 하는 것은 별 의미가 없습니다.
마지막 `putStrLn`은 아무것에도 바인딩하지 않았다는 점에 주목하세요.
`do` 블록에서는 **마지막 동작을 앞의 두 동작처럼 이름에 바인딩할 수 없기** 때문입니다.
나중에 모나드의 세계로 들어갈 때 정확한 이유를 알게 될 것입니다.
지금은 `do` 블록이 마지막 동작에서 값을 자동으로 꺼내 자체 결과로 삼는다고 생각하세요.

마지막 줄을 제외하면 `do` 블록에서 바인딩이 없는 모든 줄은 바인딩을 사용해 쓸 수도 있습니다.
따라서 `putStrLn "BLAH"`을 `_ <- putStrLn "BLAH"`으로 쓸 수 있습니다.
하지만 쓸모없으므로 <code>putStrLn *something*</code>처럼 중요한 결과가 없는 I/O 동작에는 `<-`를 생략합니다.

초보자는 때때로 다음과 같이 작성하면

```{.haskell:hs}
name = getLine
```

입력에서 읽은 값을 `name`에 바인딩한다고 생각합니다.
하지만 그렇지 않습니다. 이 코드는 `getLine` I/O 동작에 `name`이라는 다른 이름을 붙일 뿐입니다.
I/O 동작에서 값을 꺼내려면 다른 I/O 동작 안에서 `<-`를 이용해 이름에 바인딩하며 해당 동작을 수행해야 한다는 점을 기억하세요.

I/O 동작은 `main`이라는 이름을 얻거나 `do` 블록으로 합성된 더 큰 I/O 동작 안에 있을 때만 수행됩니다.
`do` 블록으로 몇 개의 I/O 동작을 합친 다음 그 동작을 또 다른 `do` 블록에서 사용할 수도 있습니다.
어느 경우든 최종적으로 `main`에 포함될 때만 수행됩니다.

아, I/O 동작이 실행되는 경우가 하나 더 있습니다.
GHCi에서 I/O 동작을 입력하고 엔터를 누르면 수행됩니다.

```{.haskell:hs}
ghci> putStrLn "HEEY"
HEEY
```

GHCi에 단순히 숫자를 입력하거나 함수를 호출한 뒤 엔터를 눌러도 필요한 만큼 평가하고, 결과에 `show`을 호출한 다음 암묵적으로 `putStrLn`을 사용하여 문자열을 터미널에 출력합니다.

`let` 바인딩을 기억하나요?
기억나지 않는다면 [this section](syntax-in-functions.html#let-it-be)을 읽고 기억을 되살려 보세요.
형식은 <code>let *bindings* in *expression*</code>입니다. 여기서 <code>*bindings*</code>는 표현식들에 붙일 이름들이고 <code>*expression*</code>은 그 이름들을 참조할 수 있는 평가 대상 표현식입니다.
리스트 컴프리헨션과 GHCi에서는 `in` 부분이 필요하지 않다고도 말했습니다.
`do` 블록에서는 거의 같은 방식으로 사용할 수 있습니다.
다음 예제를 보세요.

```{.haskell:hs}
import Data.Char

main = do
    putStrLn "What's your first name?"
    firstName <- getLine
    putStrLn "What's your last name?"
    lastName <- getLine
    let bigFirstName = map toUpper firstName
        bigLastName = map toUpper lastName
    putStrLn $ "hey " ++ bigFirstName ++ " " ++ bigLastName ++ ", how are you?"
```

`do` 블록의 I/O 동작들이 같은 들여쓰기로 정렬되어 있는 것이 보이나요?
`let`도 I/O 동작들과 정렬되어 있고 `let`에 있는 이름들끼리도 정렬되어 있습니다.
하스켈은 들여쓰기가 중요하기 때문에 좋은 습관입니다.
여기서 `map toUpper firstName`을 실행하여 `"John"` 같은 문자열을 `"JOHN"` 같은 훨씬 멋진 문자열로 바꿨습니다.
대문자로 바뀐 문자열을 이름에 바인딩한 다음 나중에 터미널에 출력할 문자열에서 사용했습니다.

언제 `<-`를 쓰고 언제 `let` 바인딩을 사용해야 하는지 궁금할 수 있습니다.
`<-`는 (지금으로서는) I/O 동작을 수행하고 그 결과를 이름에 바인딩하는 것임을 기억하세요.
하지만 `map toUpper firstName`은 I/O 동작이 아닙니다.
하스켈의 순수 표현식입니다.
그러므로 I/O 동작의 결과를 이름에 바인딩하려면 `<-`를, 순수 표현식을 이름에 바인딩하려면 `let` 바인딩을 쓰세요.
`let firstName = getLine`처럼 했다면 `getLine` I/O 동작에 다른 이름을 붙인 것뿐이며 실제로 수행하려면 여전히 `<-`를 통해야 합니다.

이제 계속 한 줄을 읽고 각 단어의 순서가 아니라 단어 안의 철자 순서를 뒤집어 같은 줄을 출력하는 프로그램을 만들겠습니다.
빈 줄을 입력하면 프로그램 실행이 멈춥니다.
프로그램은 다음과 같습니다.

```{.haskell:hs}
main = do
    line <- getLine
    if null line
        then return ()
        else do
            putStrLn $ reverseWords line
            main

reverseWords :: String -> String
reverseWords = unwords . map reverse . words
```

코드를 살펴보기 전에 실행해 보면 무슨 일을 하는지 감을 잡을 수 있습니다.

::: {.hintbox}
**유용한 팁**: 프로그램을 실행하려면 `ghc --make helloworld`으로 컴파일한 후 `./helloworld`으로 생성된 실행 파일을 실행하거나, `runhaskell` 명령을 `runhaskell helloworld.hs`처럼 사용하여 즉시 프로그램을 실행할 수 있습니다.
:::

먼저 `reverseWords` 함수를 살펴봅시다.
`"hey there man"` 같은 문자열을 받아 `words`를 호출하고 `["hey","there","man"]` 같은 단어들의 리스트를 만드는 일반 함수입니다.
그런 다음 리스트에 `reverse`를 매핑해 `["yeh","ereht","nam"]`를 얻고, `unwords`를 이용해 다시 하나의 문자열로 합치면 최종적으로 `"yeh ereht nam"`을 얻습니다.
여기서 함수 합성을 어떻게 사용했는지 보세요.
함수 합성 없이 작성한다면 `reverseWords st = unwords (map reverse (words st))`처럼 작성했어야 합니다.

`main`은 어떨까요?
먼저 `getLine`을 수행해 터미널에서 한 줄을 읽고 그 줄을 `line`이라고 명명합니다.
이제 조건 표현식이 나옵니다.
하스켈에서는 모든 표현식이 어떤 값을 가져야 하므로 모든 `if`에 대응하는 `else`가 필요하다는 점을 기억하세요.
조건이 참일 때(이 경우 입력한 줄이 비어 있을 때) 한 I/O 동작을 수행하고, 거짓일 때 `else` 아래의 I/O 동작을 수행하도록 `if`를 만듭니다.
그렇기 때문에 I/O `do` 블록의 `if`는 <code>if *condition* then *I/O action* else *I/O action*.</code> 형태여야 합니다.

먼저 `else` 절 아래에서 일어나는 일을 살펴봅시다.
`else` 뒤에는 정확히 하나의 I/O 동작이 있어야 하므로 `do` 블록을 사용해 두 I/O 동작을 하나로 합칩니다.
그 부분을 다음과 같이 작성할 수도 있습니다.

```{.haskell:hs}
else (do
    putStrLn $ reverseWords line
    main)
```

이렇게 하면 `do` 블록이 하나의 I/O 동작임이 더 명확해지지만 보기 좋지 않습니다.
어쨌든 `do` 블록 내부에서는 `getLine`에서 읽어 온 줄에 `reverseWords`을 호출한 다음 결과를 터미널에 출력합니다.
그 후에는 `main`을 수행합니다.
재귀적으로 호출되지만 `main` 자체가 I/O 동작이므로 괜찮습니다.
따라서 어떤 의미에서는 프로그램의 시작으로 돌아갑니다.

그렇다면 `null line`이 참이면 어떻게 될까요?
그 경우 `then` 뒤에 있는 동작이 수행됩니다.
위 코드를 보면 `then return ()`이라고 쓰여 있습니다.
C, 자바, 파이썬 같은 명령형 언어를 사용한 적이 있다면 아마 이 `return`가 무엇을 하는지 이미 안다고 생각하여 이 아주 긴 단락을 건너뛰었을지도 모릅니다.
그런데 중요한 점은 **하스켈의 `return`은 대부분 다른 언어의 `return`과 전혀 다르다는 것입니다!**
이름이 같아서 많은 사람이 혼란스러워하지만 실제로는 상당히 다릅니다.
명령형 언어에서 `return`은 보통 메서드나 서브루틴의 실행을 종료하고 호출자에게 값을 반환합니다.
하스켈에서는(특히 I/O 동작에서) 순수한 값으로부터 I/O 동작을 만듭니다.
앞서 살펴본 상자 비유를 떠올리면 값을 받아 상자로 감싸는 것입니다.
결과로 얻는 I/O 동작은 실제로 아무것도 하지 않고 그 값을 결과로 담고 있을 뿐입니다.
따라서 I/O 문맥에서 `return "haha"`의 타입은 `IO String`입니다.
순수한 값을 아무 일도 하지 않는 I/O 동작으로 바꾸는 이유가 무엇일까요?
왜 프로그램에 필요 이상으로 `IO` 표식을 붙일까요?
빈 입력 줄일 때 수행할 I/O 동작이 필요했기 때문입니다.
그래서 `return ()`을 작성해 아무 일도 하지 않는 I/O 동작을 만들었습니다.

`return`을 사용한다고 해서 I/O `do` 블록의 실행이 종료되는 것은 아닙니다.
예를 들어 다음 프로그램은 마지막 줄까지 문제없이 실행됩니다.

```{.haskell:hs}
main = do
    return ()
    return "HAHAHA"
    line <- getLine
    return "BLAH BLAH BLAH"
    return 4
    putStrLn line
```

이 `return`들은 결과를 담고 있으면서 실제로 아무 일도 하지 않는 I/O 동작을 만들 뿐이며, 이름에 바인딩하지 않았으므로 결과는 버려집니다.
`return`과 `<-`를 조합하면 값을 이름에 바인딩할 수 있습니다.

```{.haskell:hs}
main = do
    a <- return "hell"
    b <- return "yeah!"
    putStrLn $ a ++ " " ++ b
```

보시다시피 `return`은 `<-`와 어느 정도 반대입니다.
`return`은 값을 받아 상자로 감싸지만, `<-`는 상자를 받아(동작을 수행하고) 값을 꺼내 이름에 바인딩합니다.
하지만 이렇게 하는 것은 다소 불필요합니다. 특히 `do` 블록에서 `let` 바인딩으로 다음과 같이 이름에 바인딩할 수 있으니까요.

```{.haskell:hs}
main = do
    let a = "hell"
        b = "yeah"
    putStrLn $ a ++ " " ++ b
```

I/O `do` 블록을 다룰 때 `return`은 주로 아무것도 하지 않는 I/O 동작을 만들어야 하거나, `do` 블록으로 만든 I/O 동작의 결과가 마지막 동작의 결과값과 달라야 할 때 사용합니다. 이 경우 `return`을 이용해 원하는 결과를 담은 I/O 동작을 만들고 맨 끝에 넣습니다.

::: {.hintbox}
`do` 블록에는 I/O 동작 하나만 들어갈 수도 있습니다.
이 경우 해당 I/O 동작만 작성하는 것과 같습니다.
이 사례에서는 `else`에도 `do`가 있기 때문에 `then do return ()`이라고 쓰는 편을 선호하는 사람도 있습니다.
:::

파일로 넘어가기 전에 I/O를 다룰 때 유용한 함수 몇 가지를 살펴봅시다.

`putStr`{.label .function}은 문자열을 매개변수로 받아 그 문자열을 터미널에 출력할 I/O 동작을 반환한다는 점에서 `putStrLn`과 매우 비슷합니다. 다만 `putStr`은 문자를 출력한 다음 새 줄로 넘어가지 않고 `putStrLn`은 새 줄로 넘어갑니다.

```{.haskell:hs}
main = do   putStr "Hey, "
            putStr "I'm "
            putStrLn "Andy!"
```

```{.plain}
$ runhaskell putstr_test.hs
Hey, I'm Andy!
```

타입 시그니처는 `putStr :: String -> IO ()`이므로 결과 I/O 동작 내부의 값은 유닛입니다.
의미 없는 값이므로 바인딩해 봐야 소용없습니다.

`putChar`{.label .function}는 문자 하나를 받아 터미널에 출력할 I/O 동작을 반환합니다.

```{.haskell:hs}
main = do   putChar 't'
            putChar 'e'
            putChar 'h'
```

```{.plain}
$ runhaskell putchar_test.hs
teh
```

`putStr`은 실제로 `putChar`의 도움을 받아 재귀적으로 정의됩니다.
`putStr`의 경계 조건은 빈 문자열입니다. 빈 문자열을 출력할 때는 `return ()`을 사용해 아무 일도 하지 않는 I/O 동작을 반환합니다.
비어 있지 않다면 `putChar`로 문자열의 첫 문자를 출력하고 재귀적으로 `putStr`을 이용해 나머지를 출력합니다.

```{.haskell:hs}
putStr :: String -> IO ()
putStr [] = return ()
putStr (x:xs) = do
    putChar x
    putStr xs
```

순수 코드에서처럼 I/O에서도 재귀를 사용할 수 있음을 보세요.
순수 코드와 마찬가지로 경계 사례를 정의한 다음 실제 결과가 무엇인지 생각합니다.
첫 번째 문자를 출력하고 이어서 문자열의 나머지를 출력하는 동작입니다.

`print`{.label .function}는 `Show`의 인스턴스인 임의 타입의 값(문자열로 표현하는 방법을 아는 값)을 받아 `show`를 호출하여 문자열로 바꾼 다음 터미널에 출력합니다.
기본적으로 `putStrLn . show`일 뿐입니다.
먼저 값에 `show`를 실행한 다음 그 결과를 `putStrLn`에 전달하여 값을 출력할 I/O 동작을 반환합니다.

```{.haskell:hs}
main = do   print True
            print 2
            print "haha"
            print 3.2
            print [3,4,3]
```

```{.haskell:hs}
$ runhaskell print_test.hs
True
2
"haha"
3.2
[3,4,3]
```

보시다시피 아주 편리한 함수입니다.
I/O 동작은 `main`에 포함되거나 GHCi 프롬프트에서 평가하려 할 때만 수행된다고 설명했던 것을 기억하나요?
`3`이나 `[1,2,3]` 같은 값을 입력하고 엔터를 누르면 GHCi는 실제로 그 값에 `print`를 사용하여 터미널에 표시합니다!

```{.haskell:hs}
ghci> 3
3
ghci> print 3
3
ghci> map (++"!") ["hey","ho","woo"]
["hey!","ho!","woo!"]
ghci> print (map (++"!") ["hey","ho","woo"])
["hey!","ho!","woo!"]
```

문자열을 출력하려 할 때는 따옴표를 함께 출력하고 싶지 않으므로 일반적으로 `putStrLn`을 쓰지만 다른 타입의 값을 터미널에 출력할 때는 `print`를 가장 많이 사용합니다.

`getChar`{.function .label}는 입력에서 문자 하나를 읽는 I/O 동작입니다.
I/O 동작 내부의 결과가 `Char`이므로 타입 시그니처는 `getChar :: IO Char`입니다.
버퍼링 때문에 사용자가 엔터를 누르기 전까지는 실제로 문자를 읽지 않는다는 점에 주의하세요.

```{.haskell:hs}
main = do
    c <- getChar
    if c /= ' '
        then do
            putChar c
            main
        else return ()
```

이 프로그램은 문자를 읽고 공백인지 확인하는 것처럼 보입니다.
공백이라면 실행을 중단하고 아니라면 터미널에 출력한 후 같은 일을 다시 반복합니다.
대체로 그렇게 동작하지만 예상한 방식과는 조금 다릅니다.
다음을 보세요.

```{.plain}
$ runhaskell getchar_test.hs
hello sir
hello
```

두 번째 줄이 입력입니다.
`hello sir`를 입력한 뒤 엔터를 누릅니다.
버퍼링 때문에 문자를 입력할 때마다 실행되는 것이 아니라 엔터를 누른 후에야 프로그램 실행이 시작됩니다.
하지만 일단 엔터를 누르면 지금까지 입력한 내용을 처리합니다.
이 프로그램을 가지고 놀면서 감을 잡아 보세요!

`when`{.label .function} 함수는 `Control.Monad`에 있습니다(사용하려면 `import Control.Monad`를 실행하세요).
`do` 블록에서는 제어 흐름 문장처럼 보이지만 실제로는 일반 함수라는 점이 흥미롭습니다.
불리언 값과 I/O 동작을 받습니다.
불리언 값이 `True`라면 전달한 것과 동일한 I/O 동작을 반환합니다.
하지만 `False`라면 `return ()` 동작, 즉 아무 일도 하지 않는 I/O 동작을 반환합니다.
앞서 `getChar`를 설명할 때 사용한 코드를 `when`으로 다시 작성할 수 있습니다.

```{.haskell:hs}
import Control.Monad

main = do
    c <- getChar
    when (c /= ' ') $ do
        putChar c
        main
```

보시다시피 <code>if *something* then do *some I/O action* else return ()</code> 패턴을 캡슐화하는 데 유용합니다.

`sequence`{.label .function}는 I/O 동작들의 리스트를 받아 그 동작들을 차례로 수행하는 I/O 동작을 반환합니다.
그 I/O 동작의 결과는 수행된 모든 I/O 동작의 결과들을 담은 리스트입니다.
타입 시그니처는 `sequence :: [IO a] -> IO [a]`입니다.
다음과 같이 하는 것은

```{.haskell:hs}
main = do
    a <- getLine
    b <- getLine
    c <- getLine
    print [a,b,c]
```

다음과 똑같습니다.

```{.haskell:hs}
main = do
    rs <- sequence [getLine, getLine, getLine]
    print rs
```

따라서 `sequence [getLine, getLine, getLine]`은 `getLine`을 세 번 수행하는 I/O 동작을 만듭니다.
그 동작을 이름에 바인딩하면 모든 결과의 리스트를 갖게 됩니다. 이 경우에는 사용자가 프롬프트에 입력한 세 항목의 리스트입니다.

`sequence`를 사용하는 흔한 패턴은 `print`나 `putStrLn` 같은 함수를 리스트에 매핑하는 것입니다.
`map print [1,2,3,4]`를 수행하면 I/O 동작이 만들어지지는 않습니다.
`[print 1, print 2, print 3, print 4]`라고 작성한 것과 같기 때문에 I/O 동작들의 리스트를 만듭니다.
I/O 동작들의 리스트를 하나의 I/O 동작으로 바꾸려면 sequence를 사용해야 합니다.

```{.haskell:hs}
ghci> sequence (map print [1,2,3,4,5])
1
2
3
4
5
[(),(),(),(),()]
```

맨 끝의 `[(),(),(),(),()]`은 무엇일까요?
GHCi에서 I/O 동작을 평가할 때 해당 동작을 수행한 후 결과를 출력합니다. 단 결과가 `()`이라면 출력하지 않습니다.
그래서 GHCi에서 `putStrLn "hehe"`을 평가하면 `hehe`만 출력합니다(`putStrLn "hehe"`이 담고 있는 결과가 `()`이기 때문입니다).
하지만 GHCi에서 `getLine`을 수행하면 결과도 출력됩니다. `getLine`의 타입은 `IO String`이기 때문입니다.

I/O 동작을 반환하는 함수를 리스트에 매핑한 다음 sequence를 사용하는 일이 아주 흔하므로 편의 함수 `mapM`{.label .function}과 `mapM_`{.label .function}가 도입되었습니다.
`mapM`은 함수와 리스트를 받아 함수를 리스트에 매핑한 뒤 sequence를 적용합니다.
`mapM_`도 같은 일을 하되 나중에 결과를 버립니다.
보통 연결한 I/O 동작들의 결과에 관심이 없을 때 `mapM_`를 사용합니다.

```{.haskell:hs}
ghci> mapM print [1,2,3]
1
2
3
[(),(),()]
ghci> mapM_ print [1,2,3]
1
2
3
```

`forever`{.label .function}는 I/O 동작을 받아 전달받은 동작을 영원히 반복하는 I/O 동작을 반환합니다.
`Control.Monad`에 있습니다.
다음 작은 프로그램은 사용자에게 무언가를 입력하라고 무한히 요청하고 대문자로 바꿔 돌려줍니다.

```{.haskell:hs}
import Control.Monad
import Data.Char

main = forever $ do
    putStr "Give me some input: "
    l <- getLine
    putStrLn $ map toUpper l
```

`forM`{.label .function}(`Control.Monad`에 위치함)은 `mapM`과 비슷하지만 매개변수 순서가 바뀌었습니다.
첫 매개변수는 리스트이고 두 번째는 그 리스트에 매핑한 뒤 sequence를 적용할 함수입니다.
왜 유용할까요?
람다와 `do` 표기법을 창의적으로 사용하면 다음 같은 작업을 할 수 있습니다.

```{.haskell:hs}
import Control.Monad

main = do
    colors <- forM [1,2,3,4] (\a -> do
        putStrLn $ "Which color do you associate with the number " ++ show a ++ "?"
        color <- getLine
        return color)
    putStrLn "The colors that you associate with 1, 2, 3 and 4 are: "
    mapM putStrLn colors
```

`(\a -> do ... )`은 숫자를 받아 I/O 동작을 반환하는 함수입니다.
괄호로 감싸야 합니다. 그러지 않으면 람다는 마지막 두 I/O 동작까지 자기에게 속한다고 생각합니다.
내부 `do` 블록에서 `return color`을 수행한다는 점에 주목하세요.
이렇게 해서 `do` 블록이 정의하는 I/O 동작이 우리가 입력한 색상을 결과로 담게 합니다.
실제로는 이렇게 할 필요가 없었습니다. `getLine`가 이미 그 결과를 담고 있기 때문입니다.
`color <- getLine`을 실행하고 `return color`을 실행하는 것은 `getLine`에서 결과를 꺼낸 다음 다시 감싸는 것뿐이므로 그냥 `getLine`을 수행하는 것과 같습니다.
두 매개변수로 호출한 `forM`은 I/O 동작을 만들며, 그 결과를 `colors`에 바인딩합니다.
`colors`는 문자열을 담은 일반 리스트일 뿐입니다.
마지막에 `mapM putStrLn colors`을 실행하여 모든 색상을 출력합니다.

`forM`은 리스트의 각 원소에 대한 I/O 동작을 만들라는 뜻으로 생각하면 됩니다.
각 I/O 동작이 하는 일은 동작을 만드는 데 사용된 원소에 따라 달라질 수 있습니다.
마지막으로 동작들을 수행하고 결과들을 무언가에 바인딩합니다.
꼭 바인딩하지 않아도 되며 결과를 그냥 버려도 됩니다.

```{.plain}
$ runhaskell form_test.hs
Which color do you associate with the number 1?
white
Which color do you associate with the number 2?
blue
Which color do you associate with the number 3?
red
Which color do you associate with the number 4?
orange
The colors that you associate with 1, 2, 3 and 4 are:
white
blue
red
orange
```

실제로 `forM` 없이도 같은 작업을 할 수 있었지만 `forM`을 사용하면 더 읽기 쉽습니다.
보통 `do` 표기법으로 그 자리에서 정의한 동작들을 매핑하고 sequence를 적용하려고 할 때 `forM`을 작성합니다.
같은 맥락에서 마지막 줄은 `forM colors putStrLn`으로 대체할 수도 있었습니다.

이번 절에서는 입출력의 기초를 배웠습니다.
I/O 동작이 무엇인지, 어떻게 입출력을 가능하게 하는지, 언제 실제로 수행되는지도 알게 되었습니다.
다시 강조하면 I/O 동작은 하스켈의 다른 값들과 비슷한 값입니다.
함수의 매개변수로 전달할 수 있고 함수도 결과로 I/O 동작을 반환할 수 있습니다.
특별한 점은 `main` 함수에 포함되거나 GHCi에서 입력한 줄의 결과가 되면 수행된다는 것입니다.
그때 화면에 무언가를 쓰거나 스피커에서 Yakety Sax를 재생할 수 있습니다.
각 I/O 동작은 현실 세계에서 어떤 것을 가져왔는지 알려 줄 결과도 담을 수 있습니다.

`putStrLn` 같은 함수를 문자열을 받아 화면에 출력하는 함수로 생각하지 마세요.
문자열을 받아 I/O 동작을 반환하는 함수라고 생각하세요.
그 I/O 동작은 수행될 때 터미널에 아름다운 시를 출력합니다.

## 파일과 스트림 {#files-and-streams}

![streams](assets/images/input-and-output/streams.png){.right width=464 height=322}

`getChar`는 터미널에서 문자 하나를 읽는 I/O 동작입니다.
`getLine`은 터미널에서 한 줄을 읽는 I/O 동작입니다.
둘 다 매우 직관적이며 대부분의 프로그래밍 언어에는 이와 비슷한 함수나 문장이 있습니다.
이제 `getContents`{.label .function}를 만나 봅시다.
`getContents`는 파일 끝 문자를 만날 때까지 표준 입력에서 모든 내용을 읽는 I/O 동작입니다.
타입은 `getContents :: IO String`입니다.
`getContents`의 멋진 점은 지연 I/O를 수행한다는 것입니다.
`foo <- getContents`을 수행해도 모든 입력을 한 번에 읽어 메모리에 저장한 다음 `foo`에 바인딩하지 않습니다.
아니요, 게으릅니다!
*"그래, 그래. 진행하면서 정말 필요할 때 터미널에서 입력을 읽을게!"*라고 말하는 셈입니다.

`getContents`는 한 프로그램의 출력을 우리 프로그램의 입력으로 파이프 연결할 때 아주 유용합니다.
유닉스 계열 시스템에서 파이프가 어떻게 동작하는지 모른다면 간단히 소개하겠습니다.
다음 짧은 하이쿠가 들어 있는 텍스트 파일을 만듭시다.

```{.plain}
I'm a lil' teapot
What's with that airplane food, huh?
It's so small, tasteless
```

네, 형편없는 하이쿠입니다. 그래서요?
좋은 하이쿠 튜토리얼을 아는 분이 있다면 알려 주세요.

이제 `forever` 함수를 소개하면서 작성한 작은 프로그램을 떠올려 보세요.
사용자에게 한 줄의 입력을 요청하고 대문자로 바꿔 돌려준 뒤 이 일을 무한히 반복했습니다.
다시 위로 스크롤할 필요가 없도록 여기 다시 보여 드립니다.

```{.haskell:hs}
import Control.Monad
import Data.Char

main = forever $ do
    putStr "Give me some input: "
    l <- getLine
    putStrLn $ map toUpper l
```

프로그램을 `capslocker.hs` 같은 이름으로 저장하여 컴파일하겠습니다.
그런 다음 유닉스 파이프를 사용하여 텍스트 파일을 작은 프로그램에 직접 전달하겠습니다.
인자로 주어진 파일을 출력하는 GNU *cat* 프로그램의 도움을 받겠습니다.
보세요, 짜잔!

```{.plain}
$ ghc --make capslocker
[1 of 1] Compiling Main             ( capslocker.hs, capslocker.o )
Linking capslocker ...
$ cat haiku.txt
I'm a lil' teapot
What's with that airplane food, huh?
It's so small, tasteless
$ cat haiku.txt | ./capslocker
I'M A LIL' TEAPOT
WHAT'S WITH THAT AIRPLANE FOOD, HUH?
IT'S SO SMALL, TASTELESS
capslocker <stdin>: hGetLine: end of file
```

보시다시피 한 프로그램(여기서는 *cat*)의 출력을 다른 프로그램(*capslocker*)의 입력으로 연결하려면 `|` 문자를 사용합니다.
우리가 한 일은 *capslocker*를 실행하여 터미널에 하이쿠를 입력한 다음 파일 끝 문자를 입력하는 것(보통 Ctrl-D를 눌러 수행)과 거의 같습니다.
*cat haiku.txt*를 실행하며 “잠깐, 터미널에 출력하지 말고 *capslocker*에 전달해!”라고 말하는 것과 같습니다.

그러므로 `forever`을 사용해 본질적으로 하는 일은 입력을 받아 어떤 출력으로 변환하는 것입니다.
따라서 `getContents`를 사용하여 프로그램을 더 짧고 좋게 만들 수 있습니다.

```{.haskell:hs}
import Data.Char

main = do
    contents <- getContents
    putStr (map toUpper contents)
```

`getContents` I/O 동작을 실행하고 생성되는 문자열에 `contents`라는 이름을 붙입니다.
그 문자열에 `toUpper`를 매핑하고 터미널에 출력합니다.
문자열은 기본적으로 지연 평가되는 리스트이고 `getContents`는 지연 I/O를 사용하므로 대문자 버전을 출력하기 전에 전체 내용을 한꺼번에 읽어 메모리에 저장하려 하지 않는다는 점을 기억하세요.
오히려 실제로 필요할 때만 입력에서 한 줄을 읽으므로 읽어 가면서 대문자 버전을 출력합니다.

```{.plain}
$ cat haiku.txt | ./capslocker
I'M A LIL' TEAPOT
WHAT'S WITH THAT AIRPLANE FOOD, HUH?
IT'S SO SMALL, TASTELESS
```

멋집니다. 잘 작동하네요.
그냥 *capslocker*를 실행하여 직접 줄을 입력해 보면 어떨까요?

```{.plain}
$ ./capslocker
hey ho
HEY HO
lets go
LETS GO
```

Ctrl-D를 눌러 종료했습니다.
꽤 좋네요!
보시다시피 대문자로 바꾼 입력을 한 줄씩 다시 출력합니다.
`getContents`의 결과가 `contents`에 바인딩되었을 때 실제 문자열이 메모리에 표현되는 것이 아니라 나중에 문자열을 만들어 낼 약속에 가깝습니다.
`contents`에 `toUpper`를 매핑하는 것도 나중에 얻을 내용에 그 함수를 매핑하겠다는 약속입니다.
마지막으로 `putStr`이 실행되면 앞의 약속에 *"이봐, 대문자로 변환된 줄이 필요해!"*라고 말합니다.
아직 줄이 없으므로 `contents`에 *"이봐, 터미널에서 실제로 한 줄을 읽어 오는 게 어때?"*라고 말합니다.
그때 `getContents`가 실제로 터미널에서 읽어 구체적인 값을 요구한 코드에 줄을 전달합니다.
그 코드는 해당 줄에 `toUpper`를 매핑하고 `putStr`에 전달하면 출력됩니다.
이후 `putStr`은 *"이봐, 다음 줄이 필요해. 어서!"*라고 말하며 파일 끝 문자가 더 이상 입력이 없음을 알릴 때까지 반복합니다.

입력을 받아 10자보다 짧은 줄만 출력하는 프로그램을 만들어 봅시다.
살펴보세요.

```{.haskell:hs}
main = do
    contents <- getContents
    putStr (shortLinesOnly contents)

shortLinesOnly :: String -> String
shortLinesOnly input =
    let allLines = lines input
        shortLines = filter (\line -> length line < 10) allLines
        result = unlines shortLines
    in  result
```

프로그램의 I/O 부분을 가능한 한 짧게 만들었습니다.
프로그램이 입력을 받아 이를 바탕으로 출력을 내야 하므로 입력 내용을 읽고 함수를 실행한 뒤 함수의 반환값을 출력하는 방식으로 구현할 수 있습니다.

`shortLinesOnly` 함수는 다음과 같이 동작합니다. `"short\nlooooooooooooooong\nshort again"` 같은 문자열을 받습니다.
문자열은 세 줄이며 가운데 줄은 길고 나머지 두 줄은 짧습니다.
문자열에 `lines` 함수를 실행해 `["short", "looooooooooooooong", "short again"]`로 변환한 뒤 `allLines`라는 이름에 바인딩합니다.
이 문자열 리스트를 필터링해 10자보다 짧은 줄만 남도록 하면 `["short", "short again"]`를 얻습니다.
마지막으로 `unlines`가 리스트를 줄바꿈 문자로 구분한 단일 문자열로 결합하여 `"short\nshort again"`을 얻습니다.
실행해 봅시다.

```{.plain:hs}
i'm short
so am i
i am a loooooooooong line!!!
yeah i'm long so what hahahaha!!!!!!
short line
loooooooooooooooooooooooooooong
short
```

```{.plain:hs}
$ ghc --make shortlinesonly
[1 of 1] Compiling Main             ( shortlinesonly.hs, shortlinesonly.o )
Linking shortlinesonly ...
$ cat shortlines.txt | ./shortlinesonly
i'm short
so am i
short
```

*shortlines.txt*의 내용을 *shortlinesonly*에 파이프로 전달하면 출력에는 짧은 줄만 포함됩니다.

입력에서 문자열을 얻고 함수로 변환한 다음 출력하는 패턴은 매우 흔해서 이를 더 쉽게 해 주는 `interact`{.label .function} 함수가 있습니다.
`interact`는 매개변수로 `String -> String` 타입의 함수를 받아 입력을 받고 그 함수를 적용한 다음 결과를 출력하는 I/O 동작을 반환합니다.
우리 프로그램에서 사용하도록 수정해 봅시다.

```{.haskell:hs}
main = interact shortLinesOnly

shortLinesOnly :: String -> String
shortLinesOnly input =
    let allLines = lines input
        shortLines = filter (\line -> length line < 10) allLines
        result = unlines shortLines
    in  result
```

더 적은 코드로도(읽기 어렵긴 하지만) 구현할 수 있음을 보여 주고 함수 합성 실력을 뽐내기 위해 조금 더 수정합시다.

```{.haskell:hs}
main = interact $ unlines . filter ((<10) . length) . lines
```

와, 실제로 단 한 줄로 줄였습니다. 꽤 멋지군요!

`interact`는 파이프로 내용을 전달받고 결과를 출력하는 프로그램을 만들 때에도, 사용자에게 입력 한 줄을 받아 결과를 돌려준 뒤 다시 한 줄을 받는 것처럼 보이는 프로그램을 만들 때에도 사용할 수 있습니다.
두 방식 사이에 실질적 차이는 없고 사용자가 프로그램을 어떻게 사용하는지에 달려 있습니다.

계속 한 줄을 읽고 그 줄이 회문인지 아닌지 알려 주는 프로그램을 만들겠습니다.
`getLine`으로 한 줄을 읽고 회문인지 알려 준 뒤 `main`을 다시 실행할 수도 있습니다.
하지만 `interact`를 쓰면 더 간단합니다.
`interact`를 사용할 때 입력을 원하는 출력으로 변환하려면 무엇을 해야 하는지 생각하세요.
우리의 경우 각 입력 줄을 `"palindrome"` 또는 `"not a palindrome"`으로 바꿔야 합니다.
따라서 `"elephant\nABCBA\nwhatever"` 같은 문자열을 `"not a palindrome\npalindrome\nnot a palindrome"`로 변환하는 함수를 작성해야 합니다.
해 봅시다!

```{.haskell:hs}
respondPalindromes contents = unlines (map (\xs -> if isPalindrome xs then "palindrome" else "not a palindrome") (lines contents))
    where   isPalindrome xs = xs == reverse xs
```

이를 포인트 프리 스타일로 작성해 봅시다.

```{.haskell:hs}
respondPalindromes = unlines . map (\xs -> if isPalindrome xs then "palindrome" else "not a palindrome") . lines
    where   isPalindrome xs = xs == reverse xs
```

아주 직관적입니다.
먼저 `"elephant\nABCBA\nwhatever"`을 `["elephant", "ABCBA", "whatever"]`로 변환한 다음 리스트에 람다를 매핑해 `["not a palindrome", "palindrome", "not a palindrome"]`을 얻고 `unlines`로 그 리스트를 줄바꿈으로 구분된 하나의 문자열로 합칩니다.
이제 다음과 같이 할 수 있습니다.

```{.haskell:hs}
main = interact respondPalindromes
```

시험해 봅시다.

```{.plain}
$ runhaskell palindromes.hs
hehe
not a palindrome
ABCBA
palindrome
cookie
not a palindrome
```

하나의 큰 입력 문자열을 다른 문자열로 변환하는 프로그램을 만들었음에도 한 줄씩 처리하는 것처럼 동작합니다.
하스켈은 지연 평가를 하며 결과 문자열의 첫 줄을 출력하고 싶어도 입력의 첫 줄이 없으면 출력할 수 없기 때문입니다.
따라서 입력 첫 줄을 주자마자 출력 첫 줄을 출력합니다.
파일 끝 문자를 입력해 프로그램을 종료합니다.

이 프로그램에 파일을 파이프로 전달하여 사용할 수도 있습니다.
다음 파일이 있다고 합시다.

```{.plain}
dogaroo
radar
rotor
madam
```

이를 `words.txt`로 저장합니다.
프로그램에 파이프로 전달하면 다음 결과를 얻습니다.

```{.plain}
$ cat words.txt | runhaskell palindromes.hs
not a palindrome
palindrome
palindrome
palindrome
```

이번에도 프로그램을 실행하고 단어들을 직접 표준 입력에 입력했을 때와 같은 결과를 얻습니다.
차이는 입력이 보이지 않는다는 것입니다. 키보드로 직접 입력하는 대신 파일에서 `palindromes.hs`로 전달했기 때문입니다.

이제 지연 I/O가 어떻게 동작하고 어떻게 활용할지 알 수 있을 것입니다.
주어진 입력에 어떤 출력이 나와야 하는지만 생각하고 그 변환을 수행할 함수를 작성하면 됩니다.
지연 I/O에서는 지금 출력하려는 값이 그 입력에 의존하여 반드시 필요할 때까지 입력을 소비하지 않습니다.

지금까지 터미널에 출력하고 읽는 방식으로 I/O를 다뤘습니다.
파일을 읽고 쓰는 것은 어떨까요?
어떤 의미에서는 이미 그렇게 하고 있었습니다.
터미널에서 읽는다는 것은 (다소 특별한) 파일에서 읽는 것이라고 생각할 수 있습니다.
터미널에 쓰는 것도 파일에 쓰는 것과 비슷합니다.
두 파일을 각각 *표준 출력*과 *표준 입력*을 뜻하는 `stdout`과 `stdin`이라고 부를 수 있습니다.
이 점을 기억하면서 파일을 쓰고 읽는 작업이 표준 출력에 쓰고 표준 입력에서 읽는 작업과 매우 비슷함을 확인할 것입니다.

*girlfriend.txt*라는 파일을 열어 터미널에 출력하는 아주 간단한 프로그램부터 시작하겠습니다. 이 파일에는 에이브릴 라빈의 인기곡 *Girlfriend*의 한 절이 들어 있습니다.
다음은 *girlfriend.txt*입니다.

```{.plain}
Hey! Hey! You! You!
I don't like your girlfriend!
No way! No way!
I think you need a new one!
```

그리고 다음은 프로그램입니다.

```{.haskell:hs}
import System.IO

main = do
    handle <- openFile "girlfriend.txt" ReadMode
    contents <- hGetContents handle
    putStr contents
    hClose handle
```

실행하니 예상했던 결과를 얻습니다.

```{.plain}
$ runhaskell girlfriend.hs
Hey! Hey! You! You!
I don't like your girlfriend!
No way! No way!
I think you need a new one!
```

한 줄씩 살펴봅시다.
첫 줄은 주의를 끌기 위한 네 번의 감탄입니다.
두 번째 줄에서는 에이브릴이 현재의 연인을 마음에 들어 하지 않는다고 말합니다.
세 번째 줄은 그 불만을 강조하고 네 번째 줄은 새로운 여자 친구를 찾으라고 제안합니다.

프로그램도 한 줄씩 살펴봅시다!
우리 프로그램은 여러 I/O 동작을 `do` 블록으로 묶었습니다.
`do` 블록의 첫 줄에 `openFile`{.label .function}라는 새로운 함수가 있습니다.
타입 시그니처는 `openFile :: FilePath -> IOMode -> IO Handle`입니다.
소리 내어 읽으면 `openFile`은 파일 경로와 `IOMode`를 받고, 파일을 열어 파일에 연결된 핸들을 결과로 담는 I/O 동작을 반환한다는 뜻입니다.

`FilePath`는 `String`의 [type synonym](making-our-own-types-and-typeclasses.html#type-synonyms)일 뿐이며 다음처럼 정의됩니다.

```{.haskell:hs}
type FilePath = String
```

`IOMode`는 다음처럼 정의되는 타입입니다.

```{.haskell:hs}
data IOMode = ReadMode | WriteMode | AppendMode | ReadWriteMode
```

![A FILE IN A CAKE!!!](assets/images/input-and-output/file.png){.left width=232 height=340}

일주일의 요일을 나타내는 일곱 가지 값의 타입처럼, 이 타입은 열린 파일에 무엇을 하려는지 나타내는 열거형입니다.
아주 간단하죠.
다만 이 타입은 `IOMode`이지 `IO Mode`가 아니라는 점에 주목하세요.
`IO Mode`은 어떤 `Mode` 타입의 값을 결과로 갖는 I/O 동작의 타입이지만 `IOMode`는 단순한 열거형입니다.

마지막으로 지정한 파일을 지정한 모드로 여는 I/O 동작을 반환합니다.
그 동작을 이름에 바인딩하면 `Handle`을 얻습니다.
`Handle` 타입의 값은 파일을 가리킵니다.
어떤 파일에서 읽을지 알기 위해 핸들을 사용합니다.
파일을 열고 핸들에 바인딩하지 않으면 파일에 대해 아무런 작업을 할 수 없어 소용없습니다.
그래서 여기서는 핸들을 `handle`에 바인딩했습니다.

다음 줄에는 `hGetContents`{.label .function}라는 함수가 있습니다.
`Handle`을 받으므로 어디에서 내용을 읽을지 알 수 있으며, 파일의 내용을 결과로 담은 I/O 동작인 `IO String`을 반환합니다.
이 함수는 `getContents`와 매우 비슷합니다.
유일한 차이는 `getContents`가 자동으로 표준 입력(즉 터미널)에서 읽는 반면 `hGetContents`은 어떤 파일에서 읽을지 알려 주는 파일 핸들을 받는다는 것입니다.
다른 모든 면에서는 동일하게 동작합니다.
`getContents`와 마찬가지로 `hGetContents`도 파일을 한 번에 읽고 메모리에 저장하려 하지 않고 필요에 따라 읽습니다.
`contents`을 파일의 전체 내용처럼 다룰 수 있지만 실제로 메모리에 전부 적재되지 않으므로 아주 좋습니다.
따라서 매우 큰 파일이라도 `hGetContents`을 사용한다고 메모리가 꽉 차는 것이 아니라 필요할 때 파일에서 필요한 만큼만 읽습니다.

파일을 식별하는 핸들과 파일 내용의 차이에 주목하세요. 프로그램에서는 각각 `handle`과 `contents`에 바인딩했습니다.
핸들은 어떤 파일인지를 알 수 있게 해 주는 것일 뿐입니다.
전체 파일 시스템을 아주 큰 책으로, 각 파일을 책의 한 장으로 상상하면 핸들은 장의 현재 읽기(또는 쓰기) 위치를 표시하는 책갈피이며, 내용은 실제 장입니다.

`putStr contents`으로 내용을 표준 출력에 출력하고 `hClose`{.label .function}을 실행합니다. 이 함수는 핸들을 받아 파일을 닫는 I/O 동작을 반환합니다.
`openFile`로 파일을 열었다면 직접 닫아야 합니다!

방금 한 일을 하는 또 다른 방법은 타입 시그니처가 `withFile :: FilePath -> IOMode -> (Handle -> IO a) -> IO a`인 `withFile`{.label .function} 함수를 사용하는 것입니다.
파일 경로와 `IOMode`, 그리고 핸들을 받아 어떤 I/O 동작을 반환하는 함수를 인자로 받습니다.
반환값은 파일을 열고 원하는 작업을 한 뒤 파일을 닫는 I/O 동작입니다.
최종 I/O 동작에 담긴 결과는 우리가 전달한 함수가 반환한 I/O 동작의 결과와 같습니다.
조금 복잡하게 들릴 수 있지만 람다를 이용하면 아주 간단합니다. 이전 예제를 `withFile`로 다시 작성해 봅시다.

```{.haskell:hs}
import System.IO

main = do
    withFile "girlfriend.txt" ReadMode (\handle -> do
        contents <- hGetContents handle
        putStr contents)
```

보시다시피 이전 코드와 아주 비슷합니다.
`(\handle -> ... )`은 핸들을 받아 I/O 동작을 반환하는 함수이며, 보통 이렇게 람다로 작성합니다.
그저 수행할 I/O 동작을 받아 파일을 닫는 대신 I/O 동작을 반환하는 함수를 받아야 하는 이유는 우리가 전달한 I/O 동작이 어느 파일에 작업해야 하는지 알 수 없기 때문입니다.
이 방법으로 `withFile`은 파일을 열고 우리가 준 함수에 핸들을 전달합니다.
그 함수에서 I/O 동작을 돌려받아 같은 작업을 수행하지만 이후 파일을 닫는 I/O 동작을 만듭니다.
자체 `withFile` 함수를 만드는 방법은 다음과 같습니다.

```{.haskell:hs}
withFile' :: FilePath -> IOMode -> (Handle -> IO a) -> IO a
withFile' path mode f = do
    handle <- openFile path mode
    result <- f handle
    hClose handle
    return result
```

![butter toast](assets/images/input-and-output/edd.png){.right width=246 height=360}

결과가 I/O 동작임을 알므로 `do`로 시작하면 됩니다.
먼저 파일을 열어 핸들을 얻습니다.
그런 다음 함수에 `handle`을 적용해 모든 작업을 수행할 I/O 동작을 얻습니다.
그 동작의 결과를 `result`에 바인딩하고 핸들을 닫은 뒤 `return result`를 수행합니다.
`f`에서 얻은 I/O 동작에 담긴 결과를 `return`으로 감싸면 우리가 만든 I/O 동작도 `f handle`에서 얻은 것과 같은 결과를 담게 됩니다.
예를 들어 `f handle`이 표준 입력에서 여러 줄을 읽어 파일에 쓰고 읽은 줄 수를 결과로 담는 I/O 동작을 반환한다면 `withFile'`에 사용한 결과 I/O 동작 역시 읽은 줄 수를 결과로 갖습니다.

`getContents`처럼 동작하지만 특정 파일에 적용되는 `hGetContents`이 있는 것처럼 `hGetLine`{.label .function}, `hPutStr`{.label .function}, `hPutStrLn`{.label .function}, `hGetChar`{.label .function} 등도 있습니다.
*h*가 없는 대응 함수처럼 동작하되 핸들을 매개변수로 받아 표준 입력이나 표준 출력이 아닌 특정 파일에서 작업합니다.
예를 들어 `putStrLn`은 문자열을 받아 터미널에 해당 문자열과 줄바꿈을 출력하는 I/O 동작을 반환합니다.
`hPutStrLn`은 핸들과 문자열을 받아 핸들에 연결된 파일에 해당 문자열과 줄바꿈을 쓰는 I/O 동작을 반환합니다.
마찬가지로 `hGetLine`은 핸들을 받아 해당 파일에서 한 줄을 읽는 I/O 동작을 반환합니다.

파일을 불러오고 내용을 문자열로 다루는 일이 아주 흔하므로 작업을 더 쉽게 만드는 세 가지 편리한 함수가 있습니다.

`readFile`{.label .function}의 타입 시그니처는 `readFile :: FilePath -> IO String`입니다.
`FilePath`는 `String`의 멋진 별명일 뿐이라는 점을 기억하세요.
`readFile`은 파일 경로를 받아 파일을 읽고(물론 지연 방식으로) 내용을 문자열 결과로 제공하는 I/O 동작을 반환합니다.
보통 `openFile`을 실행하고 핸들에 바인딩한 후 `hGetContents`을 수행하는 것보다 편리합니다.
이전 예제를 `readFile`로 작성할 수도 있습니다.

```{.haskell:hs}
import System.IO

main = do
    contents <- readFile "girlfriend.txt"
    putStr contents
```

파일을 식별할 핸들을 얻지 않으므로 직접 닫을 수 없습니다. 그래서 `readFile`을 사용하면 하스켈이 파일을 닫아 줍니다.

`writeFile`{.label .function}의 타입은 `writeFile :: FilePath -> String -> IO ()`입니다.
파일 경로와 해당 파일에 쓸 문자열을 받아 쓰기를 수행하는 I/O 동작을 반환합니다.
파일이 이미 존재하면 내용을 쓰기 전에 길이가 0이 되도록 잘립니다.
*girlfriend.txt*를 대문자 버전으로 변환해 *girlfriendcaps.txt*에 쓰는 방법은 다음과 같습니다.

```{.haskell:hs}
import System.IO
import Data.Char

main = do
    contents <- readFile "girlfriend.txt"
    writeFile "girlfriendcaps.txt" (map toUpper contents)
```

```{.plain}
$ runhaskell girlfriendtocaps.hs
$ cat girlfriendcaps.txt
HEY! HEY! YOU! YOU!
I DON'T LIKE YOUR GIRLFRIEND!
NO WAY! NO WAY!
I THINK YOU NEED A NEW ONE!
```

`appendFile`{.label .function}은 `writeFile`과 타입 시그니처가 같지만 `appendFile`은 파일이 이미 존재할 때 길이를 0으로 줄이지 않고 파일 끝에 내용을 덧붙입니다.

할 일이 한 줄에 하나씩 있는 *todo.txt* 파일이 있다고 합시다.
이제 표준 입력에서 한 줄을 받아 할 일 목록에 추가하는 프로그램을 만들어 보겠습니다.

```{.haskell:hs}
import System.IO

main = do
    todoItem <- getLine
    appendFile "todo.txt" (todoItem ++ "\n")
```

```{.plain}
$ runhaskell appendtodo.hs
Iron the dishes
$ runhaskell appendtodo.hs
Dust the dog
$ runhaskell appendtodo.hs
Take salad out of the oven
$ cat todo.txt
Iron the dishes
Dust the dog
Take salad out of the oven
```

`getLine`은 끝에 줄바꿈 문자를 제공하지 않으므로 각 줄 끝에 `"\n"`을 추가해야 했습니다.

아, 한 가지 더 있습니다.
`contents <- hGetContents handle`을 수행한다고 파일 전체를 한 번에 읽고 메모리에 저장하는 것은 아니라고 설명했습니다.
지연 I/O이므로 다음과 같이 하는 것은

```{.haskell:hs}
main = do
    withFile "something.txt" ReadMode (\handle -> do
        contents <- hGetContents handle
        putStr contents)
```

실제로 파일에서 출력으로 파이프를 연결하는 것과 같습니다.
리스트를 스트림으로 생각할 수 있는 것처럼 파일도 스트림으로 생각할 수 있습니다.
한 번에 한 줄을 읽어 진행하면서 터미널에 출력합니다.
그러면 파이프의 너비가 얼마나 되는지 궁금해질 수 있습니다.
디스크에는 얼마나 자주 접근할까요?
텍스트 파일의 기본 버퍼링은 보통 줄 단위 버퍼링입니다.
즉 한 번에 읽는 파일의 최소 부분이 한 줄이라는 것입니다.
그래서 여기서는 한 줄을 읽고 출력하고 다음 줄을 읽고 출력하는 식으로 동작합니다.
이진 파일의 기본 버퍼링은 보통 블록 단위 버퍼링입니다.
파일을 블록 단위로 읽는다는 뜻입니다.
블록 크기는 운영체제가 적절하다고 판단한 크기입니다.

`hSetBuffering` 함수를 사용해 버퍼링이 정확히 어떻게 동작할지 제어할 수 있습니다.
핸들과 `BufferMode`를 받아 버퍼링을 설정하는 I/O 동작을 반환합니다.
`BufferMode`는 간단한 열거형 자료형으로 `NoBuffering`, `LineBuffering` 또는 `BlockBuffering (Maybe Int)` 값을 가질 수 있습니다.
`Maybe Int`는 블록 크기를 바이트 단위로 지정하기 위한 것입니다.
`Nothing`이라면 운영체제가 블록 크기를 결정합니다.
`NoBuffering`은 한 번에 문자 하나씩 읽겠다는 뜻입니다.
`NoBuffering`은 디스크 접근이 많아서 보통 버퍼링 모드로는 비효율적입니다.

이전 코드를 다시 보겠습니다. 이번에는 줄 단위가 아닌 2048바이트 크기의 블록 단위로 파일을 읽습니다.

```{.haskell:hs}
main = do
    withFile "something.txt" ReadMode (\handle -> do
        hSetBuffering handle $ BlockBuffering (Just 2048)
        contents <- hGetContents handle
        putStr contents)
```

디스크 접근을 최소화하려 하거나 파일이 느린 네트워크 자원에 있을 때 더 큰 블록으로 읽으면 도움이 될 수 있습니다.

`hFlush`{.label .function}도 사용할 수 있습니다. 핸들을 받아 연결된 파일의 버퍼를 플러시하는 I/O 동작을 반환하는 함수입니다.
줄 버퍼링에서는 매 줄마다 버퍼를 플러시합니다.
블록 버퍼링에서는 블록을 읽은 뒤 플러시합니다.
핸들을 닫을 때에도 플러시합니다.
즉 줄바꿈 문자에 도달하면 읽기(또는 쓰기) 메커니즘은 지금까지의 데이터를 전달합니다.
하지만 `hFlush`를 이용해 지금까지 처리한 데이터를 강제로 전달할 수 있습니다.
플러시한 뒤에는 동시에 실행 중인 다른 프로그램에서도 그 데이터를 사용할 수 있습니다.

블록 단위로 버퍼링되는 파일을 읽는 일을 다음처럼 생각해 보세요. 변기에 1갤런의 물이 차면 자동으로 물을 내리도록 설정되어 있습니다.
물을 붓기 시작하여 1갤런에 도달하면 물이 자동으로 내려가고 지금까지 부은 물 속 데이터가 읽힙니다.
하지만 변기의 버튼을 눌러 수동으로 물을 내릴 수도 있습니다.
그러면 물이 내려가고 변기 속 모든 물(데이터)이 읽힙니다.
눈치채지 못했다면 변기 물을 수동으로 내리는 것이 `hFlush`의 비유입니다.
프로그래밍 비유로서 그다지 훌륭하지 않지만 마지막 농담을 위해 실제로 물을 내릴 수 있는 물체를 쓰고 싶었습니다.

이미 *todo.txt*의 할 일 목록에 새 항목을 추가하는 프로그램을 만들었으니, 이제 항목을 제거하는 프로그램을 만들어 봅시다.
먼저 코드를 보여 준 다음 함께 살펴보면 아주 쉽다는 것을 알게 될 것입니다.
`System.Directory`의 새로운 함수 몇 개와 `System.IO`의 새로운 함수 하나를 사용할 텐데, 모두 설명하겠습니다.

아무튼 *todo.txt*에서 항목을 제거하는 프로그램은 다음과 같습니다.

```{.haskell:hs}
import System.IO
import System.Directory
import Data.List

main = do
    handle <- openFile "todo.txt" ReadMode
    (tempName, tempHandle) <- openTempFile "." "temp"
    contents <- hGetContents handle
    let todoTasks = lines contents
        numberedTasks = zipWith (\n line -> show n ++ " - " ++ line) [0..] todoTasks
    putStrLn "These are your TO-DO items:"
    putStr $ unlines numberedTasks
    putStrLn "Which one do you want to delete?"
    numberString <- getLine
    let number = read numberString
        newTodoItems = delete (todoTasks !! number) todoTasks
    hPutStr tempHandle $ unlines newTodoItems
    hClose handle
    hClose tempHandle
    removeFile "todo.txt"
    renameFile tempName "todo.txt"
```

먼저 *todo.txt*를 읽기 모드로 열고 그 핸들을 `handle`에 바인딩합니다.

다음으로 아직 만나 보지 않은 `System.IO`의 함수인 `openTempFile`{.label .function}를 사용합니다.
이름만으로도 기능을 짐작할 수 있습니다.
임시 디렉터리 경로와 파일 이름의 템플릿을 받아 임시 파일을 엽니다.
거의 모든 운영체제에서 `.`은 현재 디렉터리를 뜻하므로 임시 디렉터리로 `"."`을 사용했습니다.
임시 파일의 이름 템플릿으로 `"temp"`을 사용했으므로 파일 이름은 *temp* 뒤에 임의의 문자가 붙은 형태가 됩니다.
이 함수는 임시 파일을 만드는 I/O 액션을 반환하며 그 결과는 임시 파일 이름과 핸들로 이루어진 쌍입니다.
그냥 *todo2.txt* 같은 일반 파일을 열 수도 있지만, 기존 파일을 덮어쓰지 않도록 `openTempFile`을 사용하는 편이 좋습니다.

`getCurrentDirectory`로 현재 디렉터리를 구해 `openTempFile`에 전달하는 대신 `"."`을 곧바로 `openTempFile`에 전달한 이유는 유닉스 계열 시스템과 Windows에서 `.`이 현재 디렉터리를 나타내기 때문입니다.

다음으로 *todo.txt*의 내용을 `contents`에 바인딩합니다.
문자열을 줄마다 하나씩 문자열 리스트로 나눕니다.
따라서 `todoTasks`는 `["Iron the dishes", "Dust the dog", "Take salad out of the oven"]`과 비슷한 형태가 됩니다.
0부터 시작하는 숫자와 이 리스트를 결합하면서 3 같은 숫자와 `"hey"` 같은 문자열을 받아 `"3 - hey"`을 반환하는 함수를 사용합니다. 그러면 `numberedTasks`은 `["0 - Iron the dishes", "1 - Dust the dog" ...`이 됩니다.
`unlines`로 문자열 리스트를 줄바꿈으로 구분된 하나의 문자열로 합치고 터미널에 출력합니다.
대신 `mapM putStrLn numberedTasks`를 사용할 수도 있습니다.

사용자에게 어느 항목을 삭제할지 물어보고 번호를 입력할 때까지 기다립니다.
1번인 `Dust the dog`을 삭제하고 싶다면 `1`을 입력하겠지요.
이제 `numberString`은 `"1"`이고, 문자열이 아닌 숫자가 필요하므로 `read`를 적용해 `1`을 얻고 `number`에 바인딩합니다.

`Data.List`의 `delete`과 `!!` 함수를 기억해 봅시다.
`!!`는 리스트에서 주어진 인덱스의 원소를 반환하고, `delete`는 리스트에서 해당 원소가 처음 나타나는 곳을 삭제한 새 리스트를 반환합니다.
`(todoTasks !! number)`(이제 number는 `1`입니다)은 `"Dust the dog"`을 반환합니다.
`todoTasks`에서 처음 등장하는 `"Dust the dog"`을 제거한 결과를 `newTodoItems`에 바인딩하고, `unlines`로 하나의 문자열로 합친 다음 앞서 열어 둔 임시 파일에 기록합니다.
이제 원래 파일은 그대로이고, 임시 파일에는 삭제한 줄을 제외한 원본의 모든 줄이 들어 있습니다.

그런 다음 원래 파일과 임시 파일을 모두 닫고 `removeFile`{.label .function}로 원래 파일을 제거합니다. 이 함수는 보시다시피 파일 경로를 받아 파일을 삭제합니다.
기존 *todo.txt*를 삭제하고 `renameFile`{.label .function}로 임시 파일의 이름을 *todo.txt*로 바꿉니다.
`removeFile`과 `renameFile`(둘 다 `System.Directory`에 있습니다)는 핸들이 아니라 파일 경로를 인자로 받는다는 점에 주의하세요.

이것으로 끝입니다!
더 적은 줄로 작성할 수도 있었지만, 기존 파일을 덮어쓰지 않도록 주의하고 운영체제에 임시 파일을 둘 곳을 정중하게 요청했습니다.
한번 실행해 봅시다!

```{.plain}
$ runhaskell deletetodo.hs
These are your TO-DO items:
0 - Iron the dishes
1 - Dust the dog
2 - Take salad out of the oven
Which one do you want to delete?
1

$ cat todo.txt
Iron the dishes
Take salad out of the oven

$ runhaskell deletetodo.hs
These are your TO-DO items:
0 - Iron the dishes
1 - Take salad out of the oven
Which one do you want to delete?
0

$ cat todo.txt
Take salad out of the oven
```

## 명령줄 인자 {#command-line-arguments}

![COMMAND LINE ARGUMENTS!!! ARGH](assets/images/input-and-output/arguments.png){width=449 height=380 .right}

터미널에서 실행하는 스크립트나 애플리케이션을 만들려면 명령줄 인자를 다루는 것이 거의 필수입니다.
다행히 하스켈 표준 라이브러리는 프로그램의 명령줄 인자를 가져오는 편리한 방법을 제공합니다.

앞 절에서는 할 일 목록에 항목을 추가하는 프로그램과 항목을 제거하는 프로그램을 만들었습니다.
그 접근법에는 두 가지 문제가 있습니다.
첫째는 할 일 파일의 이름을 코드에 하드코딩했다는 것입니다.
파일 이름은 무조건 *todo.txt*이고 사용자가 여러 할 일 목록을 관리할 일은 없다고 가정했습니다.

이를 해결하는 한 방법은 사용자에게 항상 어떤 파일을 할 일 목록으로 사용할지 묻는 것입니다.
어떤 항목을 삭제할지 알아낼 때 이 방법을 사용했습니다.
작동은 하지만 사용자가 프로그램을 실행하고, 질문할 때까지 기다렸다가 답을 입력해야 하므로 좋지는 않습니다.
이런 프로그램을 대화형 프로그램이라 부릅니다. 대화형 명령줄 프로그램의 어려운 점은 배치 스크립트 등으로 실행을 자동화하고 싶을 때 나타납니다.
프로그램 하나나 여러 개를 단순히 호출하는 배치 스크립트보다 프로그램과 상호작용하는 배치 스크립트를 만들기가 어렵습니다.

그래서 프로그램이 실행된 뒤 사용자에게 묻는 대신, 실행 시 사용자가 원하는 내용을 알려 주는 편이 더 좋을 때도 있습니다.
프로그램을 실행하면서 무엇을 해야 할지 전달하는 데 명령줄 인자만큼 좋은 방법이 있을까요?

`System.Environment` 모듈에는 멋진 I/O 액션 두 가지가 있습니다.
하나는 `getArgs`{.label .function}로, 타입은 `getArgs :: IO [String]`이며 프로그램 실행 시 받은 인자들을 가져와 그 결과로 인자 리스트를 담는 I/O 액션입니다.
`getProgName`{.label .function}의 타입은 `getProgName :: IO String`이며 프로그램 이름을 담는 I/O 액션입니다.

두 액션이 어떻게 작동하는지 보여 주는 작은 프로그램입니다.

```{.haskell:hs}
import System.Environment
import Data.List

main = do
    args <- getArgs
    progName <- getProgName
    putStrLn "The arguments are:"
    mapM putStrLn args
    putStrLn "The program name is:"
    putStrLn progName
```

`getArgs`과 `progName`을 `args`과 `progName`에 바인딩합니다.
`The arguments are:`라고 출력한 다음 `args`의 각 인자에 대해 `putStrLn`을 실행합니다.
마지막으로 프로그램 이름도 출력합니다.
이것을 `arg-test`로 컴파일해 봅시다.

```{.plain}
$ ./arg-test first second w00t "multi word arg"
The arguments are:
first
second
w00t
multi word arg
The program name is:
arg-test
```

멋지군요.
이 지식을 활용하면 멋진 명령줄 앱을 만들 수 있습니다.
실제로 하나 만들어 봅시다.
앞 절에서는 할 일을 추가하는 프로그램과 삭제하는 프로그램을 따로 만들었습니다.
이제 하나의 프로그램으로 합치고 명령줄 인자에 따라 동작을 결정하도록 하겠습니다.
또한 *todo.txt*뿐만 아니라 다른 파일도 다룰 수 있도록 만들겠습니다.

간단히 *todo*라고 부르고 다음 세 가지 작업을 할 수 있게 합시다.

* 할 일 보기
* 할 일 추가
* 할 일 삭제

지금은 잘못된 입력에 대해서는 크게 신경 쓰지 않겠습니다.

*todo.txt*에 `Find the magic sword of power`이라는 할 일을 추가하고 싶다면 터미널에 `todo add todo.txt "Find the magic sword of power"`라고 입력하도록 프로그램을 만들겠습니다.
할 일을 보려면 `todo view todo.txt`을, 인덱스가 2인 할 일을 제거하려면 `todo remove todo.txt 2`를 실행합니다.

먼저 명령 분배용 연관 리스트를 만들겠습니다.
명령줄 인자를 키로, 해당 함수를 값으로 갖는 간단한 연관 리스트입니다.
이 함수들은 모두 `[String] -> IO ()` 타입입니다.
인자 리스트를 매개변수로 받아 보기, 추가, 삭제 등을 수행하는 I/O 액션을 반환합니다.

```{.haskell:hs}
import System.Environment
import System.Directory
import System.IO
import Data.List

dispatch :: [(String, [String] -> IO ())]
dispatch =  [ ("add", add)
            , ("view", view)
            , ("remove", remove)
            ]
```

아직 `main`, `add`, `view`, `remove`를 정의하지 않았으니 `main`부터 시작합시다.

```{.haskell:hs}
main = do
    (command:args) <- getArgs
    let (Just action) = lookup command dispatch
    action args
```

먼저 인자들을 얻어 `(command:args)`에 바인딩합니다.
패턴 매칭을 기억한다면 첫 번째 인자가 `command`에 바인딩되고 나머지 인자는 `args`에 바인딩된다는 것을 알 수 있을 것입니다.
`todo add todo.txt "Spank the monkey"`처럼 프로그램을 호출하면 `command`은 `"add"`이 되고 `args`는 `["todo.txt", "Spank the monkey"]`이 됩니다.

다음 줄에서는 명령 분배 리스트에서 해당 명령을 검색합니다.
`"add"`이 `add`를 가리키므로 결과로 `Just add`를 얻습니다.
다시 패턴 매칭으로 `Maybe`에서 함수를 꺼냅니다.
명령 분배 리스트에 없는 명령을 입력하면 어떻게 될까요?
검색 결과가 `Nothing`이 되지만, 지금은 오류를 우아하게 처리하는 데 크게 신경 쓰지 않기로 했으므로 패턴 매칭에 실패하여 프로그램이 오류를 냅니다.

마지막으로 `action` 함수를 나머지 인자 리스트와 함께 호출합니다.
이 함수는 항목을 추가하거나, 항목 리스트를 보여 주거나, 항목을 삭제하는 I/O 액션을 반환하며 그 액션은 `main`의 `do` 블록에 포함되므로 실행됩니다.
앞의 구체적인 예에서 `action` 함수가 `add`라면 `args`(즉 `["todo.txt", "Spank the monkey"]`)로 호출되어 *todo.txt*에 `Spank the monkey`을 추가하는 I/O 액션을 반환합니다.

훌륭합니다!
이제 `add`, `view`, `remove`를 구현하기만 하면 됩니다.
`add`부터 시작합시다.

```{.haskell:hs}
add :: [String] -> IO ()
add [fileName, todoItem] = appendFile fileName (todoItem ++ "\n")
```

`todo add todo.txt "Spank the monkey"`처럼 프로그램을 호출하면 `"add"`은 `main` 블록의 첫 패턴 매칭에서 `command`에 바인딩되고 `["todo.txt", "Spank the monkey"]`은 명령 분배 리스트에서 얻은 함수에 전달됩니다.
지금은 잘못된 입력을 처리하지 않으므로 원소 두 개를 가진 리스트와 곧바로 패턴 매칭하고, 해당 줄과 줄바꿈 문자를 파일 끝에 덧붙이는 I/O 액션을 반환합니다.

다음으로 목록 보기 기능을 구현합시다.
파일의 항목을 보려면 `todo view todo.txt`을 실행합니다.
따라서 첫 패턴 매칭에서 `command`는 `"view"`이 되고 `args`는 `["todo.txt"]`이 됩니다.

```{.haskell:hs}
view :: [String] -> IO ()
view [fileName] = do
    contents <- readFile fileName
    let todoTasks = lines contents
        numberedTasks = zipWith (\n line -> show n ++ " - " ++ line) [0..] todoTasks
    putStr $ unlines numberedTasks
```

앞에서 항목 삭제 전용 프로그램에서 사용자가 삭제할 항목을 고를 수 있도록 목록을 보여 줄 때 거의 같은 일을 했습니다. 다만 여기서는 목록을 보여 주기만 합니다.

마지막으로 `remove`를 구현하겠습니다.
항목 삭제 전용 프로그램과 매우 비슷하므로 여기서 삭제가 어떻게 작동하는지 이해하지 못하겠다면 앞 프로그램의 설명을 확인하세요.
가장 큰 차이는 *todo.txt*를 하드코딩하지 않고 인자로 받는다는 것입니다.
삭제할 항목 번호도 사용자에게 묻지 않고 인자로 받습니다.

```{.haskell:hs}
remove :: [String] -> IO ()
remove [fileName, numberString] = do
    handle <- openFile fileName ReadMode
    (tempName, tempHandle) <- openTempFile "." "temp"
    contents <- hGetContents handle
    let number = read numberString
        todoTasks = lines contents
        newTodoItems = delete (todoTasks !! number) todoTasks
    hPutStr tempHandle $ unlines newTodoItems
    hClose handle
    hClose tempHandle
    removeFile fileName
    renameFile tempName fileName
```

`fileName`에 해당하는 파일과 임시 파일을 열고, 사용자가 삭제하려는 인덱스의 줄을 제거하여 임시 파일에 기록한 뒤, 원본 파일을 삭제하고 임시 파일의 이름을 다시 `fileName`으로 바꾸었습니다.

이제 멋진 전체 프로그램을 한꺼번에 살펴봅시다!

```{.haskell:hs}
import System.Environment
import System.Directory
import System.IO
import Data.List

dispatch :: [(String, [String] -> IO ())]
dispatch =  [ ("add", add)
            , ("view", view)
            , ("remove", remove)
            ]

main = do
    (command:args) <- getArgs
    let (Just action) = lookup command dispatch
    action args

add :: [String] -> IO ()
add [fileName, todoItem] = appendFile fileName (todoItem ++ "\n")

view :: [String] -> IO ()
view [fileName] = do
    contents <- readFile fileName
    let todoTasks = lines contents
        numberedTasks = zipWith (\n line -> show n ++ " - " ++ line) [0..] todoTasks
    putStr $ unlines numberedTasks

remove :: [String] -> IO ()
remove [fileName, numberString] = do
    handle <- openFile fileName ReadMode
    (tempName, tempHandle) <- openTempFile "." "temp"
    contents <- hGetContents handle
    let number = read numberString
        todoTasks = lines contents
        newTodoItems = delete (todoTasks !! number) todoTasks
    hPutStr tempHandle $ unlines newTodoItems
    hClose handle
    hClose tempHandle
    removeFile fileName
    renameFile tempName fileName
```

![fresh baked salad](assets/images/input-and-output/salad.png){.left width=143 height=200}

해결책을 정리하면, 명령을 명령줄 인자를 받아 I/O 액션을 반환하는 함수에 대응시키는 연관 리스트를 만들었습니다.
명령을 확인하고 그에 맞는 함수를 명령 분배 리스트에서 얻습니다.
나머지 명령줄 인자로 함수를 호출하여 해당 작업을 수행하는 I/O 액션을 얻고 그 액션을 실행합니다!

다른 언어에서는 커다란 switch 문 등으로 구현했을지도 모르지만 고차 함수를 사용하면 명령 분배 리스트로부터 적절한 함수를 얻고, 그 함수로부터 명령줄 인자에 맞는 I/O 액션을 얻기만 하면 됩니다.

앱을 실행해 봅시다!

```{.plain}
$ ./todo view todo.txt
0 - Iron the dishes
1 - Dust the dog
2 - Take salad out of the oven

$ ./todo add todo.txt "Pick up children from drycleaners"

$ ./todo view todo.txt
0 - Iron the dishes
1 - Dust the dog
2 - Take salad out of the oven
3 - Pick up children from drycleaners

$ ./todo remove todo.txt 2

$ ./todo view todo.txt
0 - Iron the dishes
1 - Dust the dog
2 - Pick up children from drycleaners
```

또 다른 장점은 기능을 쉽게 추가할 수 있다는 것입니다.
명령 분배 연관 리스트에 항목을 하나 추가하고 해당 함수를 구현하면 끝입니다!
연습 삼아 파일과 할 일 번호를 받아 해당 할 일을 목록 맨 위로 올리는 I/O 액션을 반환하는 `bump` 함수를 구현해 보세요.

잘못된 입력(가령 누군가 `todo UP YOURS HAHAHAHA`을 실행하는 경우)에 대해 조금 더 우아하게 실패하도록 프로그램을 개선할 수도 있습니다. 오류가 발생했다고 알리는 I/O 액션(예를 들어 `errorExit :: IO ()`)을 만들고 잘못된 입력을 검사해 오류가 있으면 오류 보고 I/O 액션을 실행하면 됩니다.
또 다른 방법은 곧 만나게 될 예외를 사용 하는 것입니다.

## 난수 {#randomness}

![this picture is the ultimate source of randomness and wackiness](assets/images/input-and-output/random.png){width=358 height=362 .right}

프로그래밍을 하다 보면 무작위 데이터가 필요한 경우가 많습니다.
주사위를 던져야 하는 게임을 만들거나 프로그램을 시험할 테스트 데이터를 생성해야 할 수도 있지요.
무작위 데이터의 쓰임새는 매우 많습니다.
사실 의사 난수라고 해야겠지요. 진정한 무작위성의 유일한 원천은 외발자전거를 탄 원숭이가 한 손에 치즈를 들고 다른 손으로 엉덩이를 잡고 있는 것이니까요.
이번 절에서는 하스켈이 무작위처럼 보이는 데이터를 생성하도록 만드는 방법을 살펴보겠습니다.

대부분의 다른 프로그래밍 언어에는 난수를 반환하는 함수가 있습니다.
함수를 호출할 때마다 (바라건대) 다른 난수가 반환됩니다.
하스켈은 어떨까요?
하스켈은 순수 함수형 언어라는 사실을 기억하세요.
이는 참조 투명성을 갖는다는 뜻입니다.
다시 말해 함수에 같은 인자를 두 번 주면 같은 결과를 두 번 반환해야 합니다.
덕분에 프로그램을 다른 방식으로 추론할 수 있고, 실제로 필요할 때까지 평가를 미룰 수 있으므로 아주 좋습니다.
함수를 호출하면 결과를 내기 전에 이상한 일을 벌이지 않는다고 확신할 수 있습니다.
중요한 것은 오직 결과입니다.
그러나 이 때문에 난수를 얻기가 조금 까다롭습니다.
다음과 같은 함수가 있다고 합시다.

```{.haskell:hs}
randomNumber :: (Num a) => a
randomNumber = 4
```

이 함수는 항상 `4`를 반환하기 때문에 난수 함수로서 별로 유용하지 않습니다. 물론 제가 주사위를 굴려서 정한 4는 완전히 무작위라고 장담할 수 있지만요.

다른 언어는 어떻게 무작위처럼 보이는 수를 만들까요?
현재 시각, 마우스를 얼마나 어디로 움직였는지, 컴퓨터 뒤에서 무슨 소리를 냈는지 등 컴퓨터에서 여러 정보를 얻고, 그에 따라 아주 무작위처럼 보이는 수를 내놓습니다.
이 요소들의 조합(무작위성)은 매 순간 다를 가능성이 크므로 다른 난수를 얻습니다.

아하.
그렇다면 하스켈에서는 무작위성 자체를 인자로 받아 그것에 따라 어떤 수(또는 다른 데이터 타입)를 반환하는 함수를 만들어 난수를 얻을 수 있습니다.

이제 `System.Random` 모듈을 만나 봅시다.
무작위성이 필요할 때 사용하는 모든 함수가 들어 있습니다.
이 모듈이 내보내는 함수 중 하나인 `random`{.label .function}를 바로 살펴봅시다.
타입은 `random :: (RandomGen g, Random a) => g -> (a, g)`입니다.
우와!
타입 선언에 새로운 타입 클래스가 등장했습니다!
`RandomGen`{.label .class} 타입 클래스는 무작위성의 원천 역할을 할 수 있는 타입을 위한 것입니다.
`Random`{.label .class} 타입 클래스는 무작위 값을 취할 수 있는 것들을 위한 것입니다.
불리언은 `True` 또는 `False`이라는 무작위 값을 취할 수 있습니다.
숫자 역시 아주 다양한 무작위 값을 취할 수 있습니다.
함수도 무작위 값을 취할 수 있을까요?
아마 그렇지 않을 것 같습니다!
`random`의 타입 선언을 자연어로 옮기면 난수 생성기(무작위성의 원천)를 받아 무작위 값과 새로운 난수 생성기를 반환한다는 뜻입니다.
왜 무작위 값뿐 아니라 새로운 생성기도 반환할까요?
잠시 후 살펴보겠습니다.

`random` 함수를 사용하려면 난수 생성기 하나를 구해야 합니다.
`System.Random` 모듈은 `StdGen`{.label .type}이라는 멋진 타입을 내보냅니다. 이 타입은 `RandomGen` 타입 클래스의 인스턴스입니다.
`StdGen`을 직접 만들거나, 시스템에 여러 무작위적인 요소를 기반으로 하나를 제공해 달라고 할 수 있습니다.

난수 생성기를 직접 만들려면 `mkStdGen`{.label .function} 함수를 사용합니다.
타입은 `mkStdGen :: Int -> StdGen`입니다.
정수를 받아 그에 따른 난수 생성기를 제공합니다.
그럼 `random`과 `mkStdGen`을 함께 사용해 (거의 무작위가 아닌) 숫자를 얻어 봅시다.

```{.haskell:hs}
ghci> random (mkStdGen 100)
```

```{.plain}
<interactive>:1:0:
    Ambiguous type variable `a' in the constraint:
      `Random a' arising from a use of `random' at <interactive>:1:0-20
    Probable fix: add a type signature that fixes these type variable(s)
```

이게 뭘까요?
아, 맞습니다. `random` 함수는 `Random` 타입 클래스에 속한 어떤 타입의 값이든 반환할 수 있으므로 원하는 타입을 하스켈에 알려 주어야 합니다.
또한 무작위 값과 난수 생성기를 쌍으로 반환한다는 것도 잊지 맙시다.

```{.haskell:hs}
ghci> random (mkStdGen 100) :: (Int, StdGen)
(-1352021624,651872571 1655838864)
```

드디어!
그럴듯하게 무작위로 보이는 수입니다!
튜플의 첫 번째 성분은 숫자이고 두 번째 성분은 새로운 난수 생성기를 텍스트로 표현한 것입니다.
같은 난수 생성기로 `random`을 다시 호출하면 어떻게 될까요?

```{.haskell:hs}
ghci> random (mkStdGen 100) :: (Int, StdGen)
(-1352021624,651872571 1655838864)
```

물론 같은 인자에는 같은 결과가 나옵니다.
그럼 다른 난수 생성기를 인자로 전달해 봅시다.

```{.haskell:hs}
ghci> random (mkStdGen 949494) :: (Int, StdGen)
(539963926,466647808 1655838864)
```

좋습니다. 다른 숫자가 나왔습니다.
타입 명시를 이용하면 이 함수에서 다른 타입의 값을 얻을 수도 있습니다.

```{.haskell:hs}
ghci> random (mkStdGen 949488) :: (Float, StdGen)
(0.8938442,1597344447 1655838864)
ghci> random (mkStdGen 949488) :: (Bool, StdGen)
(False,1485632275 40692)
ghci> random (mkStdGen 949488) :: (Integer, StdGen)
(1691547873,1597344447 1655838864)
```

동전을 세 번 던지는 것을 모의 실험하는 함수를 만들어 봅시다.
`random`이 무작위 값과 함께 새로운 생성기를 반환하지 않는다면 이 함수는 세 개의 난수 생성기를 인자로 받아 각각의 동전 던지기 결과를 반환해야 할 것입니다.
하지만 생성기 하나로 수많은 값을 취할 수 있는 `Int` 타입의 무작위 값을 만들 수 있다면, 정확히 여덟 가지 조합만 있는 동전 던지기 세 번도 가능해야 하므로 이상하게 들립니다.
바로 여기서 `random`이 값과 함께 새 생성기를 반환하는 것이 유용해집니다.

동전은 간단한 `Bool`로 나타내겠습니다.
`True`는 뒷면, `False`는 앞면입니다.

```{.haskell:hs}
threeCoins :: StdGen -> (Bool, Bool, Bool)
threeCoins gen =
    let (firstCoin, newGen) = random gen
        (secondCoin, newGen') = random newGen
        (thirdCoin, newGen'') = random newGen'
    in  (firstCoin, secondCoin, thirdCoin)
```

인자로 받은 생성기로 `random`을 호출해 동전 하나와 새로운 생성기를 얻습니다.
이번에는 새로운 생성기로 다시 호출해 두 번째 동전을 얻습니다.
세 번째 동전도 같은 방식으로 얻습니다.
매번 같은 생성기로 호출했다면 모든 동전의 값이 같아져 결과는 `(False, False, False)` 또는 `(True, True, True)`뿐이었을 것입니다.

```{.haskell:hs}
ghci> threeCoins (mkStdGen 21)
(True,True,True)
ghci> threeCoins (mkStdGen 22)
(True,False,True)
ghci> threeCoins (mkStdGen 943)
(True,False,True)
ghci> threeCoins (mkStdGen 944)
(True,True,True)
```

`random gen :: (Bool, StdGen)`이라고 명시할 필요가 없었다는 점에 주목하세요.
함수의 타입 선언에서 이미 불리언을 원한다고 명시했기 때문입니다.
따라서 하스켈은 여기서 불리언 값이 필요하다는 것을 추론할 수 있습니다.

그럼 동전을 네 번 던지고 싶다면요?
다섯 번이라면요?
`randoms`{.label .function}라는 함수가 있는데, 생성기를 받아 이를 기반으로 무한한 값의 수열을 반환합니다.

```{.haskell:hs}
ghci> take 5 $ randoms (mkStdGen 11) :: [Int]
[-1807975507,545074951,-1015194702,-1622477312,-502893664]
ghci> take 5 $ randoms (mkStdGen 11) :: [Bool]
[True,True,True,True,False]
ghci> take 5 $ randoms (mkStdGen 11) :: [Float]
[7.904789e-2,0.62691015,0.26363158,0.12223756,0.38291094]
```

`randoms`는 왜 리스트뿐 아니라 새 생성기도 반환하지 않을까요?
`randoms` 함수는 다음과 같이 아주 쉽게 구현할 수 있습니다.

```{.haskell:hs}
randoms' :: (RandomGen g, Random a) => g -> [a]
randoms' gen = let (value, newGen) = random gen in value:randoms' newGen
```

재귀적 정의입니다.
현재 생성기로 무작위 값과 새 생성기를 얻은 다음 그 값을 머리로, 새 생성기를 기반으로 한 난수들을 꼬리로 갖는 리스트를 만듭니다.
잠재적으로 무한히 많은 숫자를 생성할 수 있어야 하므로 새로운 난수 생성기를 돌려줄 수 없습니다.

다음처럼 유한한 난수 스트림과 새로운 생성기를 만들어 내는 함수도 작성할 수 있습니다.

```{.haskell:hs}
finiteRandoms :: (RandomGen g, Random a, Num n) => n -> g -> ([a], g)
finiteRandoms 0 gen = ([], gen)
finiteRandoms n gen =
    let (value, newGen) = random gen
        (restOfList, finalGen) = finiteRandoms (n-1) newGen
    in  (value:restOfList, finalGen)
```

이번에도 재귀적 정의입니다.
숫자 0개가 필요하다면 빈 리스트와 전달받은 생성기를 그대로 반환합니다.
그 외 개수에 대해서는 먼저 난수 하나와 새로운 생성기를 얻습니다.
그 난수가 머리가 됩니다.
꼬리는 새 생성기로 생성한 *n - 1*개의 숫자로 정합니다.
그런 다음 머리와 나머지 리스트를 합친 값 및 *n - 1*개의 난수를 얻으며 받은 최종 생성기를 반환합니다.

특정 범위의 무작위 값이 필요하다면 어떨까요?
지금까지 얻은 무작위 정수는 모두 터무니없이 크거나 작았습니다.
주사위를 던지고 싶다면요?
그럴 때는 `randomR`{.label .function}을 사용합니다.
타입은 `randomR :: (RandomGen g, Random a) => (a, a) -> g -> (a, g)`입니다. 즉 `random`과 비슷하지만, 하한과 상한을 정하는 값의 쌍을 첫 번째 인자로 받고 만들어지는 값은 그 범위에 속합니다.

```{.haskell:hs}
ghci> randomR (1,6) (mkStdGen 359353)
(6,1494289578 40692)
ghci> randomR (1,6) (mkStdGen 35935335)
(3,1250031057 40692)
```

`randomRs`{.label .function}도 있는데, 우리가 정의한 범위 내에서 무작위 값의 스트림을 생성합니다.
다음을 보세요.

```{.haskell:hs}
ghci> take 10 $ randomRs ('a','z') (mkStdGen 3) :: [Char]
"ndkxbvmomg"
```

멋지네요. 엄청난 비밀 비밀번호 같은데요.

이번 절이 대체 I/O와 무슨 관계가 있는지 궁금할 것입니다.
지금까지 I/O와 관련된 일은 하지 않았습니다.
지금까지는 임의의 정수로 난수 생성기를 직접 만들었습니다.
실제 프로그램에서도 그렇게 한다면 항상 같은 난수가 반환되므로 곤란합니다.
그래서 `System.Random`은 `getStdGen`{.label .function}라는 I/O 액션을 제공합니다. 타입은 `IO StdGen`입니다.
프로그램이 시작되면 시스템에 좋은 난수 생성기를 요청해 전역 생성기라는 곳에 저장합니다.
`getStdGen`을 어떤 이름에 바인딩하면 그 전역 난수 생성기를 가져옵니다.

무작위 문자열을 생성하는 간단한 프로그램입니다.

```{.haskell:hs}
import System.Random

main = do
    gen <- getStdGen
    putStr $ take 20 (randomRs ('a','z') gen)
```

```{.plain}
$ runhaskell random_string.hs
pybphhzzhuepknbykxhe
$ runhaskell random_string.hs
eiqgcxykivpudlsvvjpg
$ runhaskell random_string.hs
nzdceoconysdgcyqjruo
$ runhaskell random_string.hs
bakzhnnuzrkgvesqplrx
```

다만 `getStdGen`을 두 번 실행하면 시스템에 같은 전역 생성기를 두 번 요청한다는 점에 주의하세요.
다음처럼 하면요.

```{.haskell:hs}
import System.Random

main = do
    gen <- getStdGen
    putStrLn $ take 20 (randomRs ('a','z') gen)
    gen2 <- getStdGen
    putStr $ take 20 (randomRs ('a','z') gen2)
```

같은 문자열이 두 번 출력됩니다!
길이가 20인 서로 다른 두 문자열을 얻는 방법 하나는 무한 스트림을 만들고 처음 20자를 취해 한 줄에 출력한 다음, 그다음 20자를 취해 두 번째 줄에 출력하는 것입니다.
이를 위해 `Data.List`의 `splitAt` 함수를 사용할 수 있습니다. 이 함수는 리스트를 특정 인덱스에서 나누고 앞부분과 뒷부분을 각각 첫 번째와 두 번째 성분으로 갖는 튜플을 반환합니다.

```{.haskell:hs}
import System.Random
import Data.List

main = do
    gen <- getStdGen
    let randomChars = randomRs ('a','z') gen
        (first20, rest) = splitAt 20 randomChars
        (second20, _) = splitAt 20 rest
    putStrLn first20
    putStr second20
```

또 다른 방법은 `newStdGen`{.label .function} 액션을 사용하는 것입니다. 현재 난수 생성기를 두 개의 생성기로 나눕니다.
그중 하나로 전역 난수 생성기를 갱신하고 다른 하나를 결과로 담습니다.

```{.haskell:hs}
import System.Random

main = do
    gen <- getStdGen
    putStrLn $ take 20 (randomRs ('a','z') gen)
    gen' <- newStdGen
    putStr $ take 20 (randomRs ('a','z') gen')
```

`newStdGen`을 어떤 이름에 바인딩하면 새 난수 생성기를 얻을 뿐 아니라 전역 생성기도 갱신됩니다. 따라서 `getStdGen`을 다시 실행하여 바인딩하면 `gen`과 다른 생성기를 얻게 됩니다.

사용자에게 프로그램이 생각하고 있는 숫자를 맞혀 보게 하는 작은 프로그램입니다.

```{.haskell:hs}
import System.Random
import Control.Monad(when)

main = do
    gen <- getStdGen
    askForNumber gen

askForNumber :: StdGen -> IO ()
askForNumber gen = do
    let (randNumber, newGen) = randomR (1,10) gen :: (Int, StdGen)
    putStr "Which number in the range from 1 to 10 am I thinking of? "
    numberString <- getLine
    when (not $ null numberString) $ do
        let number = read numberString
        if randNumber == number
            then putStrLn "You are correct!"
            else putStrLn $ "Sorry, it was " ++ show randNumber
        askForNumber newGen
```

![jack of diamonds](assets/images/input-and-output/jackofdiamonds.png){.left width=313 height=280}

난수 생성기를 받아 사용자에게 숫자를 입력받고 정답을 맞혔는지 알려 주는 I/O 액션을 반환하는 `askForNumber` 함수를 만듭니다.
이 함수에서 먼저 인자로 받은 생성기를 기반으로 난수와 새로운 생성기를 만들어 각각 `randNumber`과 `newGen`이라고 부릅니다.
생성한 숫자가 `7`이라고 합시다.
그러면 사용자에게 우리가 생각하는 숫자를 맞혀 보라고 합니다.
`getLine`을 실행하고 그 결과를 `numberString`에 바인딩합니다.
사용자가 `7`을 입력하면 `numberString`은 `"7"`이 됩니다.
다음으로 `when`을 사용하여 사용자가 입력한 문자열이 빈 문자열인지 검사합니다.
빈 문자열이라면 `return ()`이라는 빈 I/O 액션이 실행되어 사실상 프로그램이 종료됩니다.
그렇지 않으면 바로 그 `do` 블록에 해당하는 액션이 실행됩니다.
`numberString`에 `read`를 적용하여 숫자로 변환하므로 `number`는 이제 `7`입니다.

::: {.hintbox}
**잠깐!**
사용자가 `read`로 읽을 수 없는 입력(예를 들어 `"haha"`)을 주면 프로그램이 보기 흉한 오류 메시지와 함께 종료됩니다.
잘못된 입력으로 프로그램이 중단되지 않기를 원한다면 문자열 읽기에 실패했을 때 빈 리스트를 반환하는 `reads`{.label .function}를 사용하세요.
성공하면 원하는 값과 소비되지 않은 문자열을 각 성분으로 갖는 튜플 하나가 들어 있는 리스트를 반환합니다.
:::

입력한 숫자가 무작위로 생성된 숫자와 같은지 검사하고 사용자에게 적절한 메시지를 보여 줍니다.
그런 다음 이번에는 앞서 얻은 새 생성기를 이용해 `askForNumber`를 재귀적으로 호출합니다. 그러면 방금 실행한 것과 같지만 다른 생성기에 의존하는 I/O 액션이 만들어지고, 그 액션을 실행합니다.

`main`은 시스템에서 난수 생성기를 얻고 그것을 인자로 `askForNumber`를 호출해 초기 액션을 얻기만 합니다.

프로그램을 실행해 봅시다!

```{.plain}
$ runhaskell guess_the_number.hs
Which number in the range from 1 to 10 am I thinking of? 4
Sorry, it was 3
Which number in the range from 1 to 10 am I thinking of? 10
You are correct!
Which number in the range from 1 to 10 am I thinking of? 2
Sorry, it was 4
Which number in the range from 1 to 10 am I thinking of? 5
Sorry, it was 10
Which number in the range from 1 to 10 am I thinking of?
```

같은 프로그램을 다음과 같이 만들 수도 있습니다.

```{.haskell:hs}
import System.Random
import Control.Monad(when)

main = do
    gen <- getStdGen
    let (randNumber, _) = randomR (1,10) gen :: (Int, StdGen)
    putStr "Which number in the range from 1 to 10 am I thinking of? "
    numberString <- getLine
    when (not $ null numberString) $ do
        let number = read numberString
        if randNumber == number
            then putStrLn "You are correct!"
            else putStrLn $ "Sorry, it was " ++ show randNumber
        newStdGen
        main
```

이전 버전과 아주 비슷하지만, 생성기를 받아 갱신된 생성기로 자신을 재귀적으로 호출하는 함수를 만드는 대신 모든 일을 `main`에서 수행합니다.
사용자에게 정답을 맞혔는지 알려 준 다음 전역 생성기를 갱신하고 `main`을 다시 호출합니다.
둘 다 올바른 접근이지만 첫 번째 방법은 `main`의 일이 더 적고 쉽게 재사용할 수 있는 함수도 제공하므로 저는 그쪽을 더 좋아합니다.

## 바이트 문자열 {#bytestrings}

![like normal string, only they byte ... what a pedestrian pun this is](assets/images/input-and-output/chainchomp.png){.right width=306 height=390}

리스트는 멋지고 유용한 자료 구조입니다.
지금까지 거의 모든 곳에서 리스트를 사용했습니다.
리스트에 적용하는 함수가 아주 많고 하스켈의 지연 평가 덕분에 다른 언어의 for와 while 반복문 대신 리스트 필터링과 매핑을 사용할 수 있습니다. 정말 필요할 때만 평가하므로 무한 리스트(심지어 무한 리스트들의 무한 리스트!)도 문제가 되지 않습니다.
따라서 표준 입력이나 파일을 읽을 때 스트림을 나타내는 데도 리스트를 사용할 수 있습니다.
실제로 필요한 시점에만 내용에 접근하더라도 파일을 열어 문자열로 읽을 수 있습니다.

그러나 파일을 문자열로 처리하는 데는 한 가지 단점이 있습니다. 느리기 쉽다는 것입니다.
아시다시피 `String`은 `[Char]`의 타입 동의어입니다.
예를 들어 유니코드 문자를 표현하려면 여러 바이트가 필요하므로 `Char`의 크기는 고정되어 있지 않습니다.
게다가 리스트는 아주 지연적입니다.
`[1,2,3,4]` 같은 리스트가 있다면 정말 필요할 때만 평가됩니다.
따라서 리스트 전체는 일종의 리스트를 제공하겠다는 약속입니다.
`[1,2,3,4]`는 `1:2:3:4:[]`에 대한 문법적 설탕이라는 점을 기억하세요.
리스트의 첫 원소를 (가령 출력하여) 강제로 평가해도 나머지 리스트 `2:3:4:[]`는 여전히 리스트를 제공하겠다는 약속일 뿐이고, 그 뒤도 마찬가지입니다.
그러므로 리스트를 다음 원소가 정말 필요할 때 제공되며 그다음 원소를 제공할 약속도 함께 전달되는 구조라고 볼 수 있습니다.
단순한 숫자 리스트를 일련의 약속으로 처리하는 것이 세상에서 가장 효율적인 방식은 아닐 수도 있다는 결론은 어렵지 않게 내릴 수 있습니다.

대부분의 경우 이러한 오버헤드는 크게 문제가 되지 않지만 큰 파일을 읽고 조작할 때는 부담이 됩니다.
그래서 하스켈에는 **바이트 문자열(bytestring)**이 있습니다.
바이트 문자열은 리스트와 비슷하지만 각 원소의 크기가 1바이트(8비트)입니다.
지연 평가를 다루는 방식도 다릅니다.

바이트 문자열에는 엄격한(strict) 것과 지연된(lazy) 것 두 종류가 있습니다.
엄격한 바이트 문자열은 `Data.ByteString`에 있으며 지연성을 완전히 없앴습니다.
어떠한 약속도 없고, 엄격한 바이트 문자열은 배열에 담긴 연속된 바이트를 나타냅니다.
무한한 엄격한 바이트 문자열 같은 것은 있을 수 없습니다.
첫 번째 바이트를 평가하면 전체를 평가해야 합니다.
장점은 섬크(thunk, *약속*의 기술적 명칭)가 없으므로 오버헤드가 적다는 것입니다.
단점은 한꺼번에 메모리로 읽어 들이므로 메모리가 더 빨리 가득 찰 가능성이 높다는 것입니다.

다른 종류의 바이트 문자열은 `Data.ByteString.Lazy`에 있습니다.
지연 평가를 하지만 리스트만큼 지연적이지는 않습니다.
앞서 말했듯 리스트에는 원소 수만큼의 섬크가 있습니다.
그래서 일부 용도에서 다소 느립니다.
지연된 바이트 문자열은 다른 접근 방식을 취합니다. 청크(chunk, thunk와 혼동하지 마세요!) 단위로 저장되며 각 청크의 크기는 32 KiB입니다.
따라서 지연된 바이트 문자열의 바이트를 (가령 출력하여) 평가하면 처음 32 KiB가 평가됩니다.
그 뒤에는 나머지 청크에 대한 약속만 존재합니다.
지연된 바이트 문자열은 크기가 32 KiB인 엄격한 바이트 문자열들의 리스트와 비슷합니다.
지연된 바이트 문자열로 파일을 처리하면 청크 단위로 읽습니다.
메모리 사용량이 급증하지 않고 32 KiB는 CPU의 L2 캐시에도 잘 들어맞을 가능성이 높으므로 좋습니다.

`Data.ByteString.Lazy`의 [documentation](https://hackage.haskell.org/package/bytestring/docs/Data-ByteString-Lazy.html)를 살펴보면 `Data.List`의 함수들과 이름이 같은 함수가 많고, 타입 시그니처에서 `[a]` 대신 `ByteString`이, `a` 대신 `Word8`이 사용된다는 것을 알 수 있습니다.
이름이 같은 함수는 대부분 리스트에 적용하는 함수와 똑같이 동작합니다.
이름이 같으므로 스크립트에서 한정된 임포트를 한 뒤 GHCi에 그 스크립트를 불러와 바이트 문자열을 가지고 놀아 봅시다.

```{.haskell:hs}
import qualified Data.ByteString.Lazy as B
import qualified Data.ByteString as S
```

`B`에는 지연된 바이트 문자열 타입과 함수가, `S`에는 엄격한 것들이 있습니다.
주로 지연된 버전을 사용할 것입니다.

`pack`{.function .label} 함수의 타입 시그니처는 `pack :: [Word8] -> ByteString`입니다.
즉 `Word8` 타입의 바이트 리스트를 받아 `ByteString`을 반환합니다.
지연적인 리스트를 받아 지연성이 덜한, 32 KiB 간격으로만 지연적인 형태로 만드는 것이라고 생각할 수 있습니다.

`Word8` 타입은 무엇일까요?
`Int`와 비슷하지만 범위가 0~255로 훨씬 작습니다.
8비트 수를 나타냅니다.
`Int`와 마찬가지로 `Num` 타입 클래스에 속합니다.
예를 들어 `5`라는 값은 어떤 수치 타입으로든 사용될 수 있는 다형적인 값이라는 것을 알고 있습니다.
따라서 `Word8` 타입도 취할 수 있습니다.

```{.haskell:hs}
ghci> B.pack [99,97,110]
Chunk "can" Empty
ghci> B.pack [98..120]
Chunk "bcdefghijklmnopqrstuvwx" Empty
```

보시다시피 타입 시스템이 숫자에 해당 타입을 선택하게 할 수 있으므로 보통 `Word8`에 크게 신경 쓸 필요는 없습니다.
`336` 같은 큰 수를 `Word8`으로 사용하면 범위를 넘어 순환한 값인 `80`이 됩니다.

`ByteString`에 몇 개의 값만 넣었으므로 청크 하나에 들어갑니다.
`Empty`는 리스트의 `[]`과 같습니다.

`unpack`{.label .function}는 `pack`의 역함수입니다.
바이트 문자열을 받아 바이트 리스트로 바꿉니다.

`fromChunks`{.label .function}는 엄격한 바이트 문자열의 리스트를 받아 지연된 바이트 문자열로 변환합니다.
`toChunks`{.label .function}는 지연된 바이트 문자열을 받아 엄격한 바이트 문자열의 리스트로 변환합니다.

```{.haskell:hs}
ghci> B.fromChunks [S.pack [40,41,42], S.pack [43,44,45], S.pack [46,47,48]]
Chunk "()*" (Chunk "+,-" (Chunk "./0" Empty))
```

작은 엄격한 바이트 문자열을 많이 가지고 있고 메모리에서 하나의 커다란 엄격한 바이트 문자열로 먼저 합치지 않은 채 효율적으로 처리하려는 경우 유용합니다.

`:`의 바이트 문자열 버전은 `cons`{.label .function}라고 부릅니다. 바이트 하나와 바이트 문자열을 받아 그 바이트를 맨 앞에 붙입니다.
하지만 지연적이므로 바이트 문자열의 첫 번째 청크가 꽉 차지 않았어도 새 청크를 만듭니다.
따라서 바이트 문자열 앞에 많은 바이트를 삽입하려면 `cons`의 엄격한 버전인 `cons'`{.label .function}을 사용하는 것이 좋습니다.

```{.haskell:hs}
ghci> B.cons 85 $ B.pack [80,81,82,84]
Chunk "U" (Chunk "PQRT" Empty)
ghci> B.cons' 85 $ B.pack [80,81,82,84]
Chunk "UPQRT" Empty
ghci> foldr B.cons B.empty [50..60]
Chunk "2" (Chunk "3" (Chunk "4" (Chunk "5" (Chunk "6" (Chunk "7" (Chunk "8" (Chunk "9" (Chunk ":" (Chunk ";" (Chunk "<"
Empty))))))))))
ghci> foldr B.cons' B.empty [50..60]
Chunk "23456789:;<" Empty
```

보시다시피 `empty`{.label .function}는 빈 바이트 문자열을 만듭니다.
`cons`와 `cons'`의 차이가 보이나요?
`foldr`로는 빈 바이트 문자열에서 시작해 숫자 리스트를 오른쪽부터 순회하며 각 숫자를 바이트 문자열의 앞에 추가했습니다.
`cons`를 사용했을 때는 각 바이트마다 청크 하나가 생겨 버려 본래 목적에 맞지 않게 되었습니다.

그 외에도 바이트 문자열 모듈에는 `Data.List`과 유사한 함수가 아주 많습니다. `head`, `tail`, `init`, `null`, `length`, `map`, `reverse`, `foldl`, `foldr`, `concat`, `takeWhile`, `filter` 등이 있습니다.

또 `System.IO`에 있는 일부 함수와 같은 이름과 동작을 갖지만 `String` 대신 `ByteString`을 사용하는 함수도 있습니다.
예를 들어 `System.IO`의 `readFile` 함수 타입은 `readFile :: FilePath -> IO String`인 반면, 바이트 문자열 모듈의 `readFile`{.label .function} 타입은 `readFile :: FilePath -> IO ByteString`입니다.
주의할 점은 엄격한 바이트 문자열을 이용해 파일을 읽으려 하면 한 번에 메모리로 읽어 들인다는 것입니다!
지연된 바이트 문자열을 이용하면 깔끔하게 청크 단위로 읽습니다.

두 파일 이름을 명령줄 인자로 받아 첫 번째 파일을 두 번째 파일로 복사하는 간단한 프로그램을 만들어 봅시다.
`System.Directory`에는 이미 `copyFile`이라는 함수가 있지만, 직접 파일 복사 함수와 프로그램을 구현해 보겠습니다.

```{.haskell:hs}
import System.Environment
import qualified Data.ByteString.Lazy as B

main = do
    (fileName1:fileName2:_) <- getArgs
    copyFile fileName1 fileName2

copyFile :: FilePath -> FilePath -> IO ()
copyFile source dest = do
    contents <- B.readFile source
    B.writeFile dest contents
```

두 개의 `FilePath`(`FilePath`는 `String`의 동의어일 뿐임을 기억하세요)를 받아 바이트 문자열을 이용해 한 파일을 다른 파일로 복사하는 I/O 액션을 반환하는 함수를 직접 만듭니다.
`main` 함수에서는 인자를 얻어 그 인자들로 함수를 호출해 I/O 액션을 얻고 실행합니다.

```{.plain}
$ runhaskell bytestringcopy.hs something.txt ../../something.txt
```

바이트 문자열을 사용하지 않는 프로그램도 거의 똑같이 생겼을 것이라는 점에 주목하세요. 차이는 `readFile`과 `writeFile` 대신 `B.readFile`과 `B.writeFile`를 사용했다는 것뿐입니다.
많은 경우 필요한 임포트를 하고 일부 함수 앞에 한정된 모듈 이름을 붙이기만 하면 일반 문자열을 사용하는 프로그램을 바이트 문자열을 사용하는 프로그램으로 변환할 수 있습니다.
가끔 문자열을 처리하도록 작성한 함수를 바이트 문자열을 처리하도록 변환해야 하지만 어렵지 않습니다.

많은 데이터를 문자열로 읽는 프로그램의 성능을 높여야 한다면 바이트 문자열을 사용해 보세요. 아주 작은 노력으로 상당한 성능 향상을 얻을 가능성이 높습니다.
저는 보통 일반 문자열로 프로그램을 작성하고 성능이 만족스럽지 않으면 바이트 문자열을 사용하도록 변환합니다.

## 예외 {#exceptions}

![timberr!!!!](assets/images/input-and-output/timber.png){.left width=308 height=394}

모든 언어에는 어떤 식으로든 실패할 수 있는 프로시저, 함수, 코드 조각이 있습니다.
어쩔 수 없는 현실입니다.
언어마다 그런 실패를 처리하는 방법이 다릅니다.
C에서는 보통 비정상적인 반환값(`-1`이나 널 포인터 등)을 사용해 함수가 반환한 것을 정상적인 값처럼 취급해서는 안 된다고 표시합니다.
반면 Java와 C#은 실패를 처리할 때 예외를 사용하는 경향이 있습니다.
예외가 던져지면 제어 흐름은 우리가 정의해 둔 코드로 이동합니다. 그 코드에서 정리 작업을 수행하고, 필요하다면 다른 오류 처리 코드에서 추가 작업을 하도록 예외를 다시 던집니다.

하스켈에는 아주 좋은 타입 시스템이 있습니다.
대수적 데이터 타입 덕분에 `Maybe`이나 `Either` 같은 타입을 사용할 수 있으며, 그 타입의 값으로 결과가 있을 수도 없을 수도 있음을 표현할 수 있습니다.
C에서 실패 시 `-1` 같은 값을 반환하는 것은 전적으로 관례의 문제입니다.
사람에게만 특별한 의미가 있지요.
주의하지 않으면 비정상적인 값을 평범한 값으로 취급해 코드에 큰 혼란을 일으킬 수도 있습니다.
하스켈의 타입 시스템은 그런 면에서 꼭 필요한 안전성을 제공합니다.
`a -> Maybe b` 함수는 `Just`으로 감싼 `b`을 만들어 내거나 `Nothing`을 반환할 수 있음을 분명히 나타냅니다.
타입이 단순한 `a -> b`과 다르므로 두 함수를 서로 바꾸어 사용하려 하면 컴파일러가 불평할 것입니다.

실패한 계산을 표현하는 타입이 있음에도 하스켈은 예외를 지원합니다. I/O 맥락에서는 예외가 더 적절하기 때문입니다.
외부 세계는 신뢰하기 어렵기 때문에 이를 다룰 때 많은 일이 잘못될 수 있습니다.
가령 파일을 열 때 여러 문제가 발생할 수 있습니다.
파일이 잠겨 있거나 아예 존재하지 않거나 하드 디스크 드라이브 자체가 없을 수도 있습니다.
따라서 이런 오류가 발생하면 코드에서 오류를 처리하는 부분으로 이동할 수 있는 것이 좋습니다.

좋습니다. I/O 코드(즉 불순한 코드)는 예외를 던질 수 있습니다.
말이 됩니다.
그렇다면 순수 코드는 어떨까요?
순수 코드 역시 예외를 던질 수 있습니다.
`div`과 `head` 함수를 생각해 보세요.
타입은 각각 `(Integral a) => a -> a -> a`과 `[a] -> a`입니다.
반환 타입에 `Maybe`나 `Either`이 없지만 둘 다 실패할 수 있습니다!
`div`은 0으로 나누려 하면 오류를 내고 `head`는 빈 리스트를 전달하면 오류를 냅니다.

```{.haskell:hs}
ghci> 4 `div` 0
*** Exception: divide by zero
ghci> head []
*** Exception: Prelude.head: empty list
```

![Stop right there, criminal scum! Nobody breaks the law on my watch! Now pay your fine or it's off to jail.](assets/images/input-and-output/police.png){width=241 height=328 .left}

순수 코드도 예외를 던질 수 있지만 예외를 잡는 것은 코드의 I/O 부분(`main`으로 이어지는 `do` 블록 안에 있을 때)에서만 가능합니다.
순수 코드는 지연적이며 명확한 실행 순서가 없으므로 어떤 것이 언제 평가될지(또는 평가되기는 할지) 알 수 없지만 I/O 코드는 그렇지 않기 때문입니다.

앞서 프로그램의 I/O 부분에서 보내는 시간을 가능한 한 줄여야 한다고 이야기했습니다.
프로그램의 로직은 대부분 순수 함수에 있어야 합니다. 순수 함수의 결과는 오직 호출 시 전달하는 인자에만 의존하기 때문입니다.
순수 함수를 다룰 때는 함수가 다른 일을 할 수 없으므로 오직 무엇을 반환할지만 생각하면 됩니다.
그만큼 삶이 편해집니다.
파일을 여는 등의 일부 로직을 I/O에서 처리하는 것이 필요하더라도 가급적 최소로 유지해야 합니다.
순수 함수는 기본적으로 지연적이므로 언제 평가될지 알 수 없고 사실 그것이 중요해서도 안 됩니다.
그러나 순수 함수가 예외를 던지기 시작하면 언제 평가되는지가 중요해집니다.
그래서 순수 함수가 던지는 예외는 코드의 I/O 부분에서만 잡을 수 있습니다.
이는 I/O 부분을 가능한 한 작게 유지하고자 하는 우리에게 좋지 않습니다.
하지만 코드의 I/O 부분에서 잡지 않으면 프로그램이 중단됩니다.
해결책은 무엇일까요?
예외와 순수 코드를 섞지 않는 것입니다.
하스켈의 강력한 타입 시스템을 활용하고 `Either`나 `Maybe` 같은 타입으로 실패했을 가능성이 있는 결과를 표현하세요.

그렇기 때문에 지금은 I/O 예외를 사용하는 방법만 살펴보겠습니다.
I/O 예외란 `main`의 일부인 I/O 액션에서 외부 세계와 소통하는 동안 문제가 발생할 때 생기는 예외입니다.
예를 들어 파일을 열려고 했는데 파일이 삭제되었을 수 있습니다.
명령줄 인자로 파일 이름을 받아 해당 파일을 열고 그 파일에 몇 줄이 있는지 알려 주는 다음 프로그램을 살펴봅시다.

```{.haskell:hs}
import System.Environment
import System.IO

main = do (fileName:_) <- getArgs
          contents <- readFile fileName
          putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"
```

아주 간단한 프로그램입니다.
`getArgs` I/O 액션을 실행하고 그 결과 리스트의 첫 문자열을 `fileName`에 바인딩합니다.
그런 다음 해당 이름을 가진 파일의 내용을 `contents`라고 부릅니다.
마지막으로 그 내용에 `lines`를 적용해 줄들의 리스트를 얻고, 그 길이를 구해 `show`에 전달하여 숫자의 문자열 표현을 얻습니다.
예상대로 동작하지만 존재하지 않는 파일 이름을 전달하면 어떻게 될까요?

```{.plain}
$ runhaskell linecount.hs i_dont_exist.txt
linecount.hs: i_dont_exist.txt: openFile: does not exist (No such file or directory)
```

아하, 파일이 존재하지 않는다는 GHC 오류 메시지가 나옵니다.
프로그램이 중단됩니다.
파일이 존재하지 않을 때 더 친절한 메시지를 출력하고 싶다면요?
한 가지 방법은 `System.Directory`의 `doesFileExist`{.label .function} 함수를 사용하여 파일을 열기 전에 존재하는지 검사하는 것입니다.

```{.haskell:hs}
import System.Environment
import System.IO
import System.Directory

main = do (fileName:_) <- getArgs
          fileExists <- doesFileExist fileName
          if fileExists
              then do contents <- readFile fileName
                      putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"
              else do putStrLn "The file doesn't exist!"
```

`fileExists <- doesFileExist fileName`을 사용한 것은 `doesFileExist`의 타입이 `doesFileExist :: FilePath -> IO Bool`이기 때문입니다. 즉 파일이 존재하는지 알려 주는 불리언 값을 결과로 담는 I/O 액션을 반환합니다.
`doesFileExist`를 `if` 표현식에 직접 사용할 수는 없습니다.

또 다른 해결책은 예외를 사용하는 것입니다.
이 맥락에서는 예외를 사용해도 전혀 문제가 없습니다.
파일이 존재하지 않는 것은 I/O에서 발생하는 예외이므로 I/O에서 잡는 것이 적합합니다.

예외로 이 문제를 처리하기 위해 `System.IO.Error`의 `catch`{.label .function} 함수를 활용하겠습니다.
타입은 `catch :: IO a -> (IOError -> IO a) -> IO a`입니다.
두 인자를 받습니다.
첫 번째는 I/O 액션입니다.
예를 들어 파일을 열려는 I/O 액션일 수도 있습니다.
두 번째는 핸들러라고 불리는 것입니다.
`catch`에 전달한 첫 I/O 액션이 I/O 예외를 던지면 그 예외가 핸들러에 전달되고 핸들러가 무엇을 할지 결정합니다.
따라서 최종 결과는 첫 번째 인자와 똑같이 동작하거나 첫 I/O 액션이 예외를 던졌을 때 핸들러가 지시하는 일을 수행하는 I/O 액션입니다.

![non sequitor](assets/images/input-and-output/puppy.png){.right width=334 height=240}

Java나 Python 같은 언어의 *try-catch* 블록에 익숙하다면 `catch` 함수는 그와 비슷합니다.
첫 번째 인자는 시도할 대상으로, 다른 명령형 언어의 *try* 블록에 있는 내용과 비슷합니다.
두 번째 인자는 예외를 받는 핸들러로, 대부분의 *catch* 블록이 예외를 받아 무슨 일이 있었는지 검사할 수 있게 하는 것과 같습니다.
예외가 던져지면 핸들러가 호출됩니다.

핸들러는 `IOError` 타입의 값을 받는데, 이것은 I/O 예외가 발생했음을 나타내는 값입니다.
던져진 예외의 종류에 대한 정보도 가지고 있습니다.
이 타입의 구현은 언어 자체의 구현에 따라 달라집니다. 즉 <code>IO *something*</code> 타입의 값과 패턴 매칭을 할 수 없는 것처럼 `IOError` 타입 값도 패턴 매칭으로 검사할 수 없습니다.
곧 배우겠지만 여러 유용한 술어를 써서 `IOError` 타입 값에 대한 정보를 알아낼 수 있습니다.

그럼 우리의 새 친구 `catch`를 사용해 봅시다!

```{.haskell:hs}
import System.Environment
import System.IO
import System.IO.Error

main = toTry `catch` handler

toTry :: IO ()
toTry = do (fileName:_) <- getArgs
           contents <- readFile fileName
           putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"

handler :: IOError -> IO ()
handler e = putStrLn "Whoops, had some trouble!"
```

우선 인자 두 개를 받으므로 백틱으로 감싸 중위 함수로 사용한 것을 볼 수 있습니다.
중위 함수로 쓰면 더 읽기 쉽습니다.
따라서 ``toTry `catch` handler``는 `catch toTry handler`과 같으며 타입에도 잘 맞습니다.
`toTry`는 실행을 시도할 I/O 액션이고 `handler`는 `IOError`를 받아 예외가 발생했을 때 실행할 액션을 반환하는 함수입니다.

한번 실행해 봅시다.

```{.plain}
$ runhaskell count_lines.hs i_exist.txt
The file has 3 lines!

$ runhaskell count_lines.hs i_dont_exist.txt
Whoops, had some trouble!
```

핸들러에서는 어떤 종류의 `IOError`를 받았는지 검사하지 않았습니다.
모든 종류의 오류에 대해 그냥 `"Whoops, had some trouble!"`라고 출력합니다.
모든 유형의 예외를 하나의 핸들러로 잡는 것은 대부분의 다른 언어에서처럼 하스켈에서도 좋지 않은 습관입니다.
프로그램을 중단하는 등의 잡고 싶지 않은 다른 예외가 발생하면 어떨까요?
그래서 다른 언어에서도 흔히 하는 것처럼 받은 예외가 어떤 종류인지 검사할 것입니다.
잡으려던 종류의 예외라면 해야 할 일을 합니다.
그렇지 않다면 예외를 다시 던집니다.
파일이 존재하지 않는 경우에 발생한 예외만 잡도록 프로그램을 수정해 봅시다.

```{.haskell:hs}
import System.Environment
import System.IO
import System.IO.Error

main = toTry `catch` handler

toTry :: IO ()
toTry = do (fileName:_) <- getArgs
           contents <- readFile fileName
           putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"

handler :: IOError -> IO ()
handler e
    | isDoesNotExistError e = putStrLn "The file doesn't exist!"
    | otherwise = ioError e
```

핸들러를 특정 그룹의 I/O 예외만 잡도록 수정한 것을 제외하면 모든 것이 같습니다.
여기서는 `System.IO.Error`의 두 가지 새로운 함수인 `isDoesNotExistError`{.label .function}와 `ioError`{.label .function}를 사용했습니다.
`isDoesNotExistError`는 `IOError`에 대한 술어입니다. 즉 `IOError`를 받아 `True` 또는 `False`를 반환하는 함수로, 타입은 `isDoesNotExistError :: IOError -> Bool`입니다.
핸들러에 전달된 예외에 적용해 파일이 존재하지 않아 발생한 오류인지 확인합니다.
여기서는 [guard](syntax-in-functions.html#guards-guards) 문법을 사용했지만 *if else*를 사용할 수도 있었습니다.
파일이 존재하지 않아 발생한 오류가 아니라면 `ioError` 함수를 사용해 핸들러에 전달된 예외를 다시 던집니다.
타입은 `ioError :: IOException -> IO a`이므로 `IOError`를 받아 그 예외를 던지는 I/O 액션을 생성합니다.
I/O 액션은 실제로 결과를 내지 않으므로 타입이 `IO a`이며 <code>IO *anything*</code>처럼 동작할 수 있습니다.

따라서 `do` 블록으로 이어 붙인 `toTry` I/O 액션이 던진 예외가 파일이 존재하지 않아 발생한 것이 아니라면 ``toTry `catch` handler``가 이를 잡은 다음 다시 던집니다.
꽤 멋지죠?

`IOError`에 적용할 수 있는 여러 술어가 있으며 가드 평가 결과가 `True`가 아니면 다음 가드로 넘어갑니다.
`IOError`에 적용할 수 있는 술어는 다음과 같습니다.

* `isAlreadyExistsError`{.function .label}
* `isDoesNotExistError`{.function .label}
* `isAlreadyInUseError`{.function .label}
* `isFullError`{.function .label}
* `isEOFError`{.function .label}
* `isIllegalOperation`{.function .label}
* `isPermissionError`{.function .label}
* `isUserError`{.function .label}

이 중 대부분은 이름만으로 뜻을 알 수 있습니다.
`isUserError`는 `userError`{.label .function} 함수를 사용하여 예외를 만들었을 때 `True`로 평가됩니다. 이 함수는 코드에서 예외를 만들고 문자열을 붙이는 데 사용됩니다.
예를 들어 `ioError $ userError "remote computer unplugged!"`처럼 할 수 있지만, `userError`로 직접 예외를 던지기보다는 `Either`나 `Maybe` 같은 타입으로 실패 가능성을 표현하는 것이 바람직합니다.

따라서 다음과 비슷한 핸들러를 만들 수 있습니다.

```{.haskell:hs}
handler :: IOError -> IO ()
handler e
    | isDoesNotExistError e = putStrLn "The file doesn't exist!"
    | isFullError e = freeSomeSpace
    | isIllegalOperation e = notifyCops
    | otherwise = ioError e
```

여기서 `notifyCops`와 `freeSomeSpace`는 직접 정의한 I/O 액션입니다.
정해 둔 어떤 조건에도 맞지 않는 예외는 반드시 다시 던지세요. 그렇지 않으면 프로그램이 실패를 알렸어야 할 상황에서도 조용히 실패하게 됩니다.

`System.IO.Error`은 오류를 일으킨 파일의 핸들이나 파일 이름처럼 예외가 갖는 속성을 알아내는 함수도 내보냅니다.
이 함수들은 `ioe`로 시작하며 문서에서 [full list of them](https://hackage.haskell.org/package/base/docs/System-IO-Error.html#g:3)을 확인할 수 있습니다.
오류가 발생한 파일의 이름을 출력하고 싶다고 합시다.
핸들러에는 오직 `IOError`만 전달되어 다른 것은 알지 못하므로 `getArgs`에서 얻은 `fileName`을 출력할 수 없습니다.
함수는 자신이 호출될 때 받은 인자에만 의존합니다.
그래서 타입이 `ioeGetFileName :: IOError -> Maybe FilePath`인 `ioeGetFileName`{.label .function} 함수를 사용할 수 있습니다.
`IOError`를 인자로 받아 `FilePath`(`String`의 타입 동의어라는 것을 기억하세요. 그러므로 사실상 같은 것입니다)을 반환할 수도 있습니다.
기본적으로 `IOError`으로부터 파일 경로를 추출할 수 있다면 추출하는 함수입니다.
예외가 발생한 원인이 된 파일 경로를 출력하도록 프로그램을 수정해 봅시다.

```{.haskell:hs}
import System.Environment
import System.IO
import System.IO.Error

main = toTry `catch` handler

toTry :: IO ()
toTry = do (fileName:_) <- getArgs
           contents <- readFile fileName
           putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"

handler :: IOError -> IO ()
handler e
    | isDoesNotExistError e =
        case ioeGetFileName e of Just path -> putStrLn $ "Whoops! File does not exist at: " ++ path
                                 Nothing -> putStrLn "Whoops! File does not exist at unknown location!"
    | otherwise = ioError e
```

`isDoesNotExistError`가 `True`인 가드에서 `case` 표현식을 사용해 `e`를 인자로 `ioeGetFileName`을 호출하고 반환된 `Maybe` 값과 패턴 매칭했습니다.
새로운 함수를 만들지 않고 어떤 것과 패턴 매칭하고 싶을 때 `case` 표현식을 흔히 사용합니다.

I/O 부분 전체에서 발생한 예외를 `catch`하기 위해 단 하나의 핸들러를 사용할 필요는 없습니다.
I/O 코드의 특정 부분만 `catch`로 감쌀 수도 있고 여러 부분을 `catch`로 감싸면서 서로 다른 핸들러를 사용할 수도 있습니다.

```{.haskell:hs}
main = do toTry `catch` handler1
          thenTryThis `catch` handler2
          launchRockets
```

여기서 `toTry`는 `handler1`을 핸들러로 사용하고 `thenTryThis`는 `handler2`를 사용합니다.
`launchRockets`는 `catch`의 인자가 아니므로 `launchRockets`이 내부적으로 `catch`를 이용해 자신의 예외를 처리하지 않는 한, 던지는 예외는 무엇이든 프로그램을 중단시킬 가능성이 큽니다.
물론 `toTry`, `thenTryThis`, `launchRockets`는 `do` 문법으로 이어 붙이고 다른 곳에 정의했다고 가정한 I/O 액션들입니다.
이는 다른 언어의 *try-catch* 블록과 비슷합니다. 프로그램 전체를 하나의 *try-catch*로 감쌀 수도 있고 코드의 서로 다른 부분에 각각 적용하는 더 세밀한 접근으로 어느 곳에서 어떤 오류 처리를 할지 제어할 수도 있습니다.

이제 I/O 예외를 다루는 방법을 알았습니다!
순수 코드에서 예외를 던지고 처리하는 방법은 여기서 다루지 않았습니다. 앞서 말했듯 하스켈은 오류를 잡기 위해 I/O로 돌아가는 것보다 훨씬 좋은 오류 표현 방법을 제공하기 때문입니다.
실패할 수 있는 I/O 액션들을 연결할 때에도 저는 그 타입이 `IO (Either a b)`과 같은 형태인 것을 선호합니다. 즉 일반적인 I/O 액션이지만 실행 시 만들어 내는 결과의 타입이 `Either a b`이므로 그 결과는 `Left a` 또는 `Right b`입니다.

