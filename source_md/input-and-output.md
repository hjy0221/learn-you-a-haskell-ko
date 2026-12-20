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

## Files and streams {#files-and-streams}

![streams](assets/images/input-and-output/streams.png){.right width=464 height=322}

`getChar` is an I/O action that reads a single character from the terminal.
`getLine` is an I/O action that reads a line from the terminal.
These two are pretty straightforward and most programming languages have some functions or statements that are parallel to them.
But now, let's meet `getContents`{.label .function}.
`getContents` is an I/O action that reads everything from the standard input until it encounters an end-of-file character.
Its type is `getContents :: IO String`.
What's cool about `getContents` is that it does lazy I/O.
When we do `foo <- getContents`, it doesn't read all of the input at once, store it in memory and then bind it to `foo`.
No, it's lazy!
It'll say: *"Yeah yeah, I'll read the input from the terminal later as we go along, when you really need it!"*.

`getContents` is really useful when we're piping the output from one program into the input of our program.
In case you don't know how piping works in unix-y systems, here's a quick primer.
Let's make a text file that contains the following little haiku:

```{.plain}
I'm a lil' teapot
What's with that airplane food, huh?
It's so small, tasteless
```

Yeah, the haiku sucks, what of it?
If anyone knows of any good haiku tutorials, let me know.

Now, recall the little program we wrote when we were introducing the `forever` function.
It prompted the user for a line, returned it to him in CAPSLOCK and then did that all over again, indefinitely.
Just so you don't have to scroll all the way back, here it is again:

```{.haskell:hs}
import Control.Monad
import Data.Char

main = forever $ do
    putStr "Give me some input: "
    l <- getLine
    putStrLn $ map toUpper l
```

We'll save that program as `capslocker.hs` or something and compile it.
And then, we're going to use a unix pipe to feed our text file directly to our little program.
We're going to use the help of the GNU *cat* program, which prints out a file that's given to it as an argument.
Check it out, booyaka!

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

As you can see, piping the output of one program (in our case that was *cat*) to the input of another (*capslocker*) is done with the `|` character.
What we've done is pretty much equivalent to just running *capslocker*, typing our haiku at the terminal and then issuing an end-of-file character (that's usually done by pressing Ctrl-D).
It's like running *cat haiku.txt* and saying: “Wait, don't print this out to the terminal, tell it to *capslocker* instead!”.

So what we're essentially doing with that use of `forever` is taking the input and transforming it into some output.
That's why we can use `getContents` to make our program even shorter and better:

```{.haskell:hs}
import Data.Char

main = do
    contents <- getContents
    putStr (map toUpper contents)
```

We run the `getContents` I/O action and name the string it produces `contents`.
Then, we map `toUpper` over that string and print that to the terminal.
Keep in mind that because strings are basically lists, which are lazy, and `getContents` is I/O lazy, it won't try to read the whole content at once and store it into memory before printing out the capslocked version.
Rather, it will print out the capslocked version as it reads it, because it will only read a line from the input when it really needs to.

```{.plain}
$ cat haiku.txt | ./capslocker
I'M A LIL' TEAPOT
WHAT'S WITH THAT AIRPLANE FOOD, HUH?
IT'S SO SMALL, TASTELESS
```

Cool, it works.
What if we just run *capslocker* and try to type in the lines ourselves?

```{.plain}
$ ./capslocker
hey ho
HEY HO
lets go
LETS GO
```

We got out of that by pressing Ctrl-D.
Pretty nice!
As you can see, it prints out our capslocked input back to us line by line.
When the result of `getContents` is bound to `contents`, it's not represented in memory as a real string, but more like a promise that it will produce the string eventually.
When we map `toUpper` over `contents`, that's also a promise to map that function over the eventual contents.
And finally when `putStr` happens, it says to the previous promise: *"Hey, I need a capslocked line!"*.
It doesn't have any lines yet, so it says to `contents`: *"Hey, how about actually getting a line from the terminal?"*.
So that's when `getContents` actually reads from the terminal and gives a line to the code that asked it to produce something tangible.
That code then maps `toUpper` over that line and gives it to `putStr`, which prints it.
And then, `putStr` says: *"Hey, I need the next line, come on!"* and this repeats until there's no more input, which is signified by an end-of-file character.

Let's make program that takes some input and prints out only those lines that are shorter than 10 characters.
Observe:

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

We've made our I/O part of the program as short as possible.
Because our program is supposed to take some input and print out some output based on the input, we can implement it by reading the input contents, running a function on them and then printing out what the function gave back.

The `shortLinesOnly` function works like this: it takes a string, like `"short\nlooooooooooooooong\nshort again"`.
That string has three lines, two of them are short and the middle one is long.
It runs the `lines` function on that string, which converts it to `["short", "looooooooooooooong", "short again"]`, which we then bind to the name `allLines`.
That list of string is then filtered so that only those lines that are shorter than 10 characters remain in the list, producing `["short", "short again"]`.
And finally, `unlines` joins that list into a single newline delimited string, giving `"short\nshort again"`.
Let's give it a go.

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

We pipe the contents of *shortlines.txt* into *shortlinesonly*, and the output contains only the short lines.

This pattern of getting some string from the input, transforming it with a function and then outputting that is so common that there exists a function which makes that even easier, called `interact`{.label .function}.
`interact` takes a function of type `String -> String` as a parameter and returns an I/O action that will take some input, run that function on it and then print out the function's result.
Let's modify our program to use that.

```{.haskell:hs}
main = interact shortLinesOnly

shortLinesOnly :: String -> String
shortLinesOnly input =
    let allLines = lines input
        shortLines = filter (\line -> length line < 10) allLines
        result = unlines shortLines
    in  result
```

Just to show that this can be achieved in much less code (even though it will be less readable) and to demonstrate our function composition skill, we're going to rework that a bit further.

```{.haskell:hs}
main = interact $ unlines . filter ((<10) . length) . lines
```

Wow, we actually reduced that to just one line, which is pretty cool!

`interact` can be used to make programs that are piped some contents into them and then dump some result out or it can be used to make programs that appear to take a line of input from the user, give back some result based on that line and then take another line and so on.
There isn't actually a real distinction between the two, it just depends on how the user is supposed to use them.

Let's make a program that continuously reads a line and then tells us if the line is a palindrome or not.
We could just use `getLine` to read a line, tell the user if it's a palindrome and then run `main` all over again.
But it's simpler if we use `interact`.
When using `interact`, think about what you need to do to transform some input into the desired output.
In our case, we have to replace each line of the input with either `"palindrome"` or `"not a palindrome"`.
So we have to write a function that transforms something like `"elephant\nABCBA\nwhatever"` into `"not a palindrome\npalindrome\nnot a palindrome"`.
Let's do this!

```{.haskell:hs}
respondPalindromes contents = unlines (map (\xs -> if isPalindrome xs then "palindrome" else "not a palindrome") (lines contents))
    where   isPalindrome xs = xs == reverse xs
```

Let's write this in point-free.

```{.haskell:hs}
respondPalindromes = unlines . map (\xs -> if isPalindrome xs then "palindrome" else "not a palindrome") . lines
    where   isPalindrome xs = xs == reverse xs
```

Pretty straightforward.
First it turns something like `"elephant\nABCBA\nwhatever"` into `["elephant", "ABCBA", "whatever"]` and then it maps that lambda over it, giving `["not a palindrome", "palindrome", "not a palindrome"]` and then `unlines` joins that list into a single, newline delimited string.
Now we can do

```{.haskell:hs}
main = interact respondPalindromes
```

Let's test this out:

```{.plain}
$ runhaskell palindromes.hs
hehe
not a palindrome
ABCBA
palindrome
cookie
not a palindrome
```

Even though we made a program that transforms one big string of input into another, it acts like we made a program that does it line by line.
That's because Haskell is lazy and it wants to print the first line of the result string, but it can't because it doesn't have the first line of the input yet.
So as soon as we give it the first line of input, it prints the first line of the output.
We get out of the program by issuing an end-of-file character.

We can also use this program by just piping a file into it.
Let's say we have this file:

```{.plain}
dogaroo
radar
rotor
madam
```

and we save it as `words.txt`.
This is what we get by piping it into our program:

```{.plain}
$ cat words.txt | runhaskell palindromes.hs
not a palindrome
palindrome
palindrome
palindrome
```

Again, we get the same output as if we had run the program and typed the words ourselves at standard input.
The difference is that we don’t see the input, because it was provided to `palindromes.hs` from a file rather than entered directly at the keyboard.

So now you probably see how lazy I/O works and how we can use it to our advantage.
You can just think in terms of what the output is supposed to be for some given input and write a function to do that transformation.
In lazy I/O, nothing is eaten from the input until it absolutely has to be because what we want to print right now depends on that input.

So far, we've worked with I/O by printing out stuff to the terminal and reading from it.
But what about reading and writing files?
Well, in a way, we've already been doing that.
One way to think about reading from the terminal is to imagine that it's like reading from a (somewhat special) file.
Same goes for writing to the terminal, it's kind of like writing to a file.
We can call these two files `stdout` and `stdin`, meaning *standard output* and *standard input*, respectively.
Keeping that in mind, we'll see that writing to and reading from files is very much like writing to the standard output and reading from the standard input.

We'll start off with a really simple program that opens a file called *girlfriend.txt*, which contains a verse from Avril Lavigne's #1&nbsp;hit *Girlfriend*, and just prints it out to the terminal.
Here's *girlfriend.txt*:

```{.plain}
Hey! Hey! You! You!
I don't like your girlfriend!
No way! No way!
I think you need a new one!
```

And here's our program:

```{.haskell:hs}
import System.IO

main = do
    handle <- openFile "girlfriend.txt" ReadMode
    contents <- hGetContents handle
    putStr contents
    hClose handle
```

Running it, we get the expected result:

```{.plain}
$ runhaskell girlfriend.hs
Hey! Hey! You! You!
I don't like your girlfriend!
No way! No way!
I think you need a new one!
```

Let's go over this line by line.
The first line is just four exclamations, to get our attention.
In the second line, Avril tells us that she doesn't like our current romantic partner.
The third line serves to emphasize that disapproval, whereas the fourth line suggests we should seek out a new girlfriend.

Let's also go over the program line by line!
Our program is several I/O actions glued together with a `do` block.
In the first line of the `do` block, we notice a new function called `openFile`{.label .function}.
This is its type signature: `openFile :: FilePath -> IOMode -> IO Handle`.
If you read that out loud, it states: `openFile` takes a file path and an `IOMode` and returns an I/O action that will open a file and have the file's associated handle encapsulated as its result.

`FilePath` is just a [type synonym](making-our-own-types-and-typeclasses.html#type-synonyms) for `String`, simply defined as:

```{.haskell:hs}
type FilePath = String
```

`IOMode` is a type that's defined like this:

```{.haskell:hs}
data IOMode = ReadMode | WriteMode | AppendMode | ReadWriteMode
```

![A FILE IN A CAKE!!!](assets/images/input-and-output/file.png){.left width=232 height=340}

Just like our type that represents the seven possible values for the days of the week, this type is an enumeration that represents what we want to do with our opened file.
Very simple.
Just note that this type is `IOMode` and not `IO Mode`.
`IO Mode` would be the type of an I/O action that has a value of some type `Mode` as its result, but `IOMode` is just a simple enumeration.

Finally, it returns an I/O action that will open the specified file in the specified mode.
If we bind that action to something we get a `Handle`.
A value of type `Handle` represents where our file is.
We'll use that handle so we know which file to read from.
It would be stupid to read a file but not bind that read to a handle because we wouldn't be able to do anything with the file.
So in our case, we bound the handle to `handle`.

In the next line, we see a function called `hGetContents`{.label .function}.
It takes a `Handle`, so it knows which file to get the contents from and returns an `IO String` --- an I/O action that holds as its result the contents of the file.
This function is pretty much like `getContents`.
The only difference is that `getContents` will automatically read from the standard input (that is from the terminal), whereas `hGetContents` takes a file handle which tells it which file to read from.
In all other respects, they work the same.
And just like `getContents`, `hGetContents` won't attempt to read the file at once and store it in memory, but it will read it as needed.
That's really cool because we can treat `contents` as the whole contents of the file, but it's not really loaded in memory.
So if this were a really huge file, doing `hGetContents` wouldn't choke up our memory, but it would read only what it needed to from the file, when it needed to.

Note the difference between the handle used to identify a file and the contents of the file, bound in our program to `handle` and `contents`.
The handle is just something by which we know what our file is.
If you imagine your whole file system to be a really big book and each file is a chapter in the book, the handle is a bookmark that shows where you're currently reading (or writing) a chapter, whereas the contents are the actual chapter.

With `putStr contents` we just print the contents out to the standard output and then we do `hClose`{.label .function}, which takes a handle and returns an I/O action that closes the file.
You have to close the file yourself after opening it with `openFile`!

Another way of doing what we just did is to use the `withFile`{.label .function} function, which has a type signature of `withFile :: FilePath -> IOMode -> (Handle -> IO a) -> IO a`.
It takes a path to a file, an `IOMode` and then it takes a function that takes a handle and returns some I/O action.
What it returns is an I/O action that will open that file, do something we want with the file and then close it.
The result encapsulated in the final I/O action that's returned is the same as the result of the I/O action that the function we give it returns.
This might sound a bit complicated, but it's really simple, especially with lambdas, here's our previous example rewritten to use `withFile`:

```{.haskell:hs}
import System.IO

main = do
    withFile "girlfriend.txt" ReadMode (\handle -> do
        contents <- hGetContents handle
        putStr contents)
```

As you can see, it's very similar to the previous piece of code.
`(\handle -> ... )` is the function that takes a handle and returns an I/O action and it's usually done like this, with a lambda.
The reason it has to take a function that returns an I/O action instead of just taking an I/O action to do and then close the file is because the I/O action that we'd pass to it wouldn't know on which file to operate.
This way, `withFile` opens the file and then passes the handle to the function we gave it.
It gets an I/O action back from that function and then makes an I/O action that's just like it, only it closes the file afterwards.
Here's how we can make our own `withFile` function:

```{.haskell:hs}
withFile' :: FilePath -> IOMode -> (Handle -> IO a) -> IO a
withFile' path mode f = do
    handle <- openFile path mode
    result <- f handle
    hClose handle
    return result
```

![butter toast](assets/images/input-and-output/edd.png){.right width=246 height=360}

We know the result will be an I/O action so we can just start off with a `do`.
First we open the file and get a handle from it.
Then, we apply `handle` to our function to get back the I/O action that does all the work.
We bind that action to `result`, close the handle and then do `return result`.
By `return`ing the result encapsulated in the I/O action that we got from `f`, we make it so that our I/O action encapsulates the same result as the one we got from `f handle`.
So if `f handle` returns an action that will read a number of lines from the standard input and write them to a file and have as its result encapsulated the number of lines it read, if we used that with `withFile'`, the resulting I/O action would also have as its result the number of lines read.

Just like we have `hGetContents` that works like `getContents` but for a specific file, there's also `hGetLine`{.label .function}, `hPutStr`{.label .function}, `hPutStrLn`{.label .function}, `hGetChar`{.label .function}, etc.
They work just like their counterparts without the *h*, only they take a handle as a parameter and operate on that specific file instead of operating on standard input or standard output.
Example: `putStrLn` is a function that takes a string and returns an I/O action that will print out that string to the terminal and a newline after it.
`hPutStrLn` takes a handle and a string and returns an I/O action that will write that string to the file associated with the handle and then put a newline after it.
In the same vein, `hGetLine` takes a handle and returns an I/O action that reads a line from its file.

Loading files and then treating their contents as strings is so common that we have these three nice little functions to make our work even easier:

`readFile`{.label .function} has a type signature of `readFile :: FilePath -> IO String`.
Remember, `FilePath` is just a fancy name for `String`.
`readFile` takes a path to a file and returns an I/O action that will read that file (lazily, of course) and bind its contents to something as a string.
It's usually more handy than doing `openFile` and binding it to a handle and then doing `hGetContents`.
Here's how we could have written our previous example with `readFile`:

```{.haskell:hs}
import System.IO

main = do
    contents <- readFile "girlfriend.txt"
    putStr contents
```

Because we don't get a handle with which to identify our file, we can't close it manually, so Haskell does that for us when we use `readFile`.

`writeFile`{.label .function} has a type of `writeFile :: FilePath -> String -> IO ()`.
It takes a path to a file and a string to write to that file and returns an I/O action that will do the writing.
If such a file already exists, it will be stomped down to zero length before being written on.
Here's how to turn *girlfriend.txt* into a CAPSLOCKED version and write it to *girlfriendcaps.txt*:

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

`appendFile`{.label .function} has a type signature that's just like `writeFile`, only `appendFile` doesn't truncate the file to zero length if it already exists but it appends stuff to it.

Let's say we have a file *todo.txt* that has one task per line that we have to do.
Now let's make a program that takes a line from the standard input and adds that to our to-do list.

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

We needed to add the `"\n"` to the end of each line because `getLine` doesn't give us a newline character at the end.

Ooh, one more thing.
We talked about how doing `contents <- hGetContents handle` doesn't cause the whole file to be read at once and stored in-memory.
It's I/O lazy, so doing this:

```{.haskell:hs}
main = do
    withFile "something.txt" ReadMode (\handle -> do
        contents <- hGetContents handle
        putStr contents)
```

is actually like connecting a pipe from the file to the output.
Just like you can think of lists as streams, you can also think of files as streams.
This will read one line at a time and print it out to the terminal as it goes along.
So you may be asking, how wide is this pipe then?
How often will the disk be accessed?
Well, for text files, the default buffering is line-buffering usually.
That means that the smallest part of the file to be read at once is one line.
That's why in this case it actually reads a line, prints it to the output, reads the next line, prints it, etc.
For binary files, the default buffering is usually block-buffering.
That means that it will read the file chunk by chunk.
The chunk size is some size that your operating system thinks is cool.

You can control how exactly buffering is done by using the `hSetBuffering` function.
It takes a handle and a `BufferMode` and returns an I/O action that sets the buffering.
`BufferMode` is a simple enumeration data type and the possible values it can hold are: `NoBuffering`, `LineBuffering` or `BlockBuffering (Maybe Int)`.
The `Maybe Int` is for how big the chunk should be, in bytes.
If it's `Nothing`, then the operating system determines the chunk size.
`NoBuffering` means that it will be read one character at a time.
`NoBuffering` usually sucks as a buffering mode because it has to access the disk so much.

Here's our previous piece of code, only it doesn't read it line by line but reads the whole file in chunks of 2048 bytes.

```{.haskell:hs}
main = do
    withFile "something.txt" ReadMode (\handle -> do
        hSetBuffering handle $ BlockBuffering (Just 2048)
        contents <- hGetContents handle
        putStr contents)
```

Reading files in bigger chunks can help if we want to minimize disk access or when our file is actually a slow network resource.

We can also use `hFlush`{.label .function}, which is a function that takes a handle and returns an I/O action that will flush the buffer of the file associated with the handle.
When we're doing line-buffering, the buffer is flushed after every line.
When we're doing block-buffering, it's after we've read a chunk.
It's also flushed after closing a handle.
That means that when we've reached a newline character, the reading (or writing) mechanism reports all the data so far.
But we can use `hFlush` to force that reporting of data that has been read so far.
After flushing, the data is available to other programs that are running at the same time.

Think of reading a block-buffered file like this: your toilet bowl is set to flush itself after it has one gallon of water inside it.
So you start pouring in water and once the gallon mark is reached, that water is automatically flushed and the data in the water that you've poured in so far is read.
But you can flush the toilet manually too by pressing the button on the toilet.
This makes the toilet flush and all the water (data) inside the toilet is read.
In case you haven't noticed, flushing the toilet manually is a metaphor for `hFlush`.
This is not a very great analogy by programming analogy standards, but I wanted a real world object that can be flushed for the punchline.

We already made a program to add a new item to our to-do list in *todo.txt*, now let's make a program to remove an item.
I'll just paste the code and then we'll go over the program together so you see that it's really easy.
We'll be using a few new functions from `System.Directory` and one new function from `System.IO`, but they'll all be explained.

Anyway, here's the program for removing an item from *todo.txt*:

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

At first, we just open *todo.txt* in read mode and bind its handle to `handle`.

Next up, we use a function that we haven't met before which is from `System.IO` --- `openTempFile`{.label .function}.
Its name is pretty self-explanatory.
It takes a path to a temporary directory and a template name for a file and opens a temporary file.
We used `"."` for the temporary directory, because `.` denotes the current directory on just about any OS.
We used `"temp"` as the template name for the temporary file, which means that the temporary file will be named *temp* plus some random characters.
It returns an I/O action that makes the temporary file and the result in that I/O action is a pair of values: the name of the temporary file and a handle.
We could just open a normal file called *todo2.txt* or something like that but it's better practice to use `openTempFile` so you know you're probably not overwriting anything.

The reason we didn't use `getCurrentDirectory` to get the current directory and then pass it to `openTempFile` but instead just passed `"."` to `openTempFile` is because `.` refers to the current directory on unix-like system and Windows

Next up, we bind the contents of *todo.txt* to `contents`.
Then, split that string into a list of strings, each string one line.
So `todoTasks` is now something like `["Iron the dishes", "Dust the dog", "Take salad out of the oven"]`.
We zip the numbers from 0 onwards and that list with a function that takes a number, like 3, and a string, like `"hey"` and returns `"3 - hey"`, so `numberedTasks` is `["0 - Iron the dishes", "1 - Dust the dog" ...`.
We join that list of strings into a single newline delimited string with `unlines` and print that string out to the terminal.
Note that instead of doing that, we could have also done `mapM putStrLn numberedTasks`

We ask the user which one they want to delete and wait for them to enter a number.
Let's say they want to delete number 1, which is `Dust the dog`, so they punch in `1`.
`numberString` is now `"1"` and because we want a number, not a string, we run `read` on that to get `1` and bind that to `number`.

Remember the `delete` and `!!` functions from `Data.List`.
`!!` returns an element from a list with some index and `delete` deletes the first occurrence of an element in a list and returns a new list without that occurrence.
`(todoTasks !! number)` (number is now `1`) returns `"Dust the dog"`.
We bind `todoTasks` without the first occurrence of `"Dust the dog"` to `newTodoItems` and then join that into a single string with `unlines` before writing it to the temporary file that we opened.
The old file is now unchanged and the temporary file contains all the lines that the old one does, except the one we deleted.

After that we close both the original and the temporary files and then we remove the original one with `removeFile`{.label .function}, which, as you can see, takes a path to a file and deletes it.
After deleting the old *todo.txt*, we use `renameFile`{.label .function} to rename the temporary file to *todo.txt*.
Be careful, `removeFile` and `renameFile` (which are both in `System.Directory` by the way) take file paths as their parameters, not handles.

And that's that!
We could have done this in even fewer lines, but we were very careful not to overwrite any existing files and politely asked the operating system to tell us where we can put our temporary file.
Let's give this a go!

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

## Command line arguments {#command-line-arguments}

![COMMAND LINE ARGUMENTS!!! ARGH](assets/images/input-and-output/arguments.png){width=449 height=380 .right}

Dealing with command line arguments is pretty much a necessity if you want to make a script or application that runs on a terminal.
Luckily, Haskell's standard library has a nice way of getting command line arguments of a program.

In the previous section, we made one program for adding a to-do item to our to-do list and one program for removing an item.
There are two problems with the approach we took.
The first one is that we just hardcoded the name of our to-do file in our code.
We just decided that the file will be named *todo.txt* and that the user will never have a need for managing several to-do lists.

One way to solve that is to always ask the user which file they want to use as their to-do list.
We used that approach when we wanted to know which item the user wants to delete.
It works, but it's not so good, because it requires the user to run the program, wait for the program to ask something and then tell that to the program.
That's called an interactive program and the difficult bit with interactive command line programs is this --- what if you want to automate the execution of that program, like with a batch script?
It's harder to make a batch script that interacts with a program than a batch script that just calls one program or several of them.

That's why it's sometimes better to have the user tell the program what they want when they run the program, instead of having the program ask the user once it's run.
And what better way to have the user tell the program what they want it to do when they run it than via command line arguments!

The `System.Environment` module has two cool I/O actions.
One is `getArgs`{.label .function}, which has a type of `getArgs :: IO [String]` and is an I/O action that will get the arguments that the program was run with and have as its contained result a list with the arguments.
`getProgName`{.label .function} has a type of `getProgName :: IO String` and is an I/O action that contains the program name.

Here's a small program that demonstrates how these two work:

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

We bind `getArgs` and `progName` to `args` and `progName`.
We say `The arguments are:` and then for every argument in `args`, we do `putStrLn`.
Finally, we also print out the program name.
Let's compile this as `arg-test`.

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

Nice.
Armed with this knowledge you could create some cool command line apps.
In fact, let's go ahead and make one.
In the previous section, we made a separate program for adding tasks and a separate program for deleting them.
Now, we're going to join that into one program, what it does will depend on the command line arguments.
We're also going to make it so it can operate on different files, not just *todo.txt*.

We'll call it simply *todo* and it'll be able to do (haha!) three different things:

* View tasks
* Add tasks
* Delete tasks

We're not going to concern ourselves with possible bad input too much right now.

Our program will be made so that if we want to add the task `Find the magic sword of power` to the file *todo.txt*, we have to punch in `todo add todo.txt "Find the magic sword of power"` in our terminal.
To view the tasks we'll just do `todo view todo.txt` and to remove the task with the index of 2, we'll do `todo remove todo.txt 2`.

We'll start by making a dispatch association list.
It's going to be a simple association list that has command line arguments as keys and functions as their corresponding values.
All these functions will be of type `[String] -> IO ()`.
They're going to take the argument list as a parameter and return an I/O action that does the viewing, adding, deleting, etc.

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

We have yet to define `main`, `add`, `view` and `remove`, so let's start with `main`:

```{.haskell:hs}
main = do
    (command:args) <- getArgs
    let (Just action) = lookup command dispatch
    action args
```

First, we get the arguments and bind them to `(command:args)`.
If you remember your pattern matching, this means that the first argument will get bound to `command` and the rest of them will get bound to `args`.
If we call our program like `todo add todo.txt "Spank the monkey"`, `command` will be `"add"` and `args` will be `["todo.txt", "Spank the monkey"]`.

In the next line, we look up our command in the dispatch list.
Because `"add"` points to `add`, we get `Just add` as a result.
We use pattern matching again to extract our function out of the `Maybe`.
What happens if our command isn't in the dispatch list?
Well then the lookup will return `Nothing`, but we said we won't concern ourselves with failing gracefully too much, so the pattern matching will fail and our program will throw a fit.

Finally, we call our `action` function with the rest of the argument list.
That will return an I/O action that either adds an item, displays a list of items or deletes an item and because that action is part of the `main` `do` block, it will get performed.
If we follow our concrete example so far and our `action` function is `add`, it will get called with `args` (so `["todo.txt", "Spank the monkey"]`) and return an I/O action that adds `Spank the monkey` to *todo.txt*.

Great!
All that's left now is to implement `add`, `view` and `remove`.
Let's start with `add`:

```{.haskell:hs}
add :: [String] -> IO ()
add [fileName, todoItem] = appendFile fileName (todoItem ++ "\n")
```

If we call our program like `todo add todo.txt "Spank the monkey"`, the `"add"` will get bound to `command` in the first pattern match in the `main` block, whereas `["todo.txt", "Spank the monkey"]` will get passed to the function that we get from the dispatch list.
So, because we're not dealing with bad input right now, we just pattern match against a list with those two elements right away and return an I/O action that appends that line to the end of the file, along with a newline character.

Next, let's implement the list viewing functionality.
If we want to view the items in a file, we do `todo view todo.txt`.
So in the first pattern match, `command` will be `"view"` and `args` will be `["todo.txt"]`.

```{.haskell:hs}
view :: [String] -> IO ()
view [fileName] = do
    contents <- readFile fileName
    let todoTasks = lines contents
        numberedTasks = zipWith (\n line -> show n ++ " - " ++ line) [0..] todoTasks
    putStr $ unlines numberedTasks
```

We already did pretty much the same thing in the program that only deleted tasks when we were displaying the tasks so that the user can choose one for deletion, only here we just display the tasks.

And finally, we're going to implement `remove`.
It's going to be very similar to the program that only deleted the tasks, so if you don't understand how deleting an item here works, check out the explanation under that program.
The main difference is that we're not hardcoding *todo.txt* but getting it as an argument.
We're also not prompting the user for the task number to delete, we're getting it as an argument.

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

We opened up the file based on `fileName` and opened a temporary file, deleted the line with the index that the user wants to delete, wrote that to the temporary file, removed the original file and renamed the temporary file back to `fileName`.

Here's the whole program at once, in all its glory!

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

To summarize our solution: we made a dispatch association that maps from commands to functions that take some command line arguments and return an I/O action.
We see what the command is and based on that we get the appropriate function from the dispatch list.
We call that function with the rest of the command line arguments to get back an I/O action that will do the appropriate thing and then just perform that action!

In other languages, we might have implemented this with a big switch case statement or whatever, but using higher order functions allows us to just tell the dispatch list to give us the appropriate function and then tell that function to give us an I/O action for some command line arguments.

Let's try our app out!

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

Another cool thing about this is that it's easy to add extra functionality.
Just add an entry in the dispatch association list and implement the corresponding function and you're laughing!
As an exercise, you can try implementing a `bump` function that will take a file and a task number and return an I/O action that bumps that task to the top of the to-do list.

You could make this program fail a bit more gracefully in case of bad input (for example, if someone runs `todo UP YOURS HAHAHAHA`) by making an I/O action that just reports there has been an error (say, `errorExit :: IO ()`) and then check for possible erroneous input and if there is erroneous input, perform the error reporting I/O action.
Another way is to use exceptions, which we will meet soon.

## Randomness {#randomness}

![this picture is the ultimate source of randomness and wackiness](assets/images/input-and-output/random.png){width=358 height=362 .right}

Many times while programming, you need to get some random data.
Maybe you're making a game where a die needs to be thrown or you need to generate some test data to test out your program.
There are a lot of uses for random data when programming.
Well, actually, pseudo-random, because we all know that the only true source of randomness is a monkey on a unicycle with a cheese in one hand and its butt in the other.
In this section, we'll take a look at how to make Haskell generate seemingly random data.

In most other programming languages, you have functions that give you back some random number.
Each time you call that function, you get back a (hopefully) different random number.
How about Haskell?
Well, remember, Haskell is a pure functional language.
What that means is that it has referential transparency.
What THAT means is that a function, if given the same parameters twice, must produce the same result twice.
That's really cool because it allows us to reason differently about programs and it enables us to defer evaluation until we really need it.
If I call a function, I can be sure that it won't do any funny stuff before giving me the results.
All that matters are its results.
However, this makes it a bit tricky for getting random numbers.
If I have a function like this:

```{.haskell:hs}
randomNumber :: (Num a) => a
randomNumber = 4
```

It's not very useful as a random number function because it will always return `4`, even though I can assure you that the 4 is completely random, because I used a die to determine it.

How do other languages make seemingly random numbers?
Well, they take various info from your computer, like the current time, how much and where you moved your mouse and what kind of noises you made behind your computer and based on that, give a number that looks really random.
The combination of those factors (that randomness) is probably different in any given moment in time, so you get a different random number.

Ah.
So in Haskell, we can make a random number then if we make a function that takes as its parameter that randomness and based on that returns some number (or other data type).

Enter the `System.Random` module.
It has all the functions that satisfy our need for randomness.
Let's just dive into one of the functions it exports then, namely `random`{.label .function}.
Here's its type: `random :: (RandomGen g, Random a) => g -> (a, g)`.
Whoa!
Some new typeclasses in this type declaration up in here!
The `RandomGen`{.label .class} typeclass is for types that can act as sources of randomness.
The `Random`{.label .class} typeclass is for things that can take on random values.
A boolean value can take on a random value, namely `True` or `False`.
A number can also take up a plethora of different random values.
Can a function take on a random value?
I don't think so, probably not!
If we try to translate the type declaration of `random` to English, we get something like: it takes a random generator (that's our source of randomness) and returns a random value and a new random generator.
Why does it also return a new generator as well as a random value?
Well, we'll see in a moment.

To use our `random` function, we have to get our hands on one of those random generators.
The `System.Random` module exports a cool type, namely `StdGen`{.label .type} that is an instance of the `RandomGen` typeclass.
We can either make a `StdGen` manually or we can tell the system to give us one based on a multitude of sort of random stuff.

To manually make a random generator, use the `mkStdGen`{.label .function} function.
It has a type of `mkStdGen :: Int -> StdGen`.
It takes an integer and based on that, gives us a random generator.
Okay then, let's try using `random` and `mkStdGen` in tandem to get a (hardly random) number.

```{.haskell:hs}
ghci> random (mkStdGen 100)
```

```{.plain}
<interactive>:1:0:
    Ambiguous type variable `a' in the constraint:
      `Random a' arising from a use of `random' at <interactive>:1:0-20
    Probable fix: add a type signature that fixes these type variable(s)
```

What's this?
Ah, right, the `random` function can return a value of any type that's part of the `Random` typeclass, so we have to inform Haskell what kind of type we want.
Also let's not forget that it returns a random value and a random generator in a pair.

```{.haskell:hs}
ghci> random (mkStdGen 100) :: (Int, StdGen)
(-1352021624,651872571 1655838864)
```

Finally!
A number that looks kind of random!
The first component of the tuple is our number whereas the second component is a textual representation of our new random generator.
What happens if we call `random` with the same random generator again?

```{.haskell:hs}
ghci> random (mkStdGen 100) :: (Int, StdGen)
(-1352021624,651872571 1655838864)
```

Of course.
The same result for the same parameters.
So let's try giving it a different random generator as a parameter.

```{.haskell:hs}
ghci> random (mkStdGen 949494) :: (Int, StdGen)
(539963926,466647808 1655838864)
```

Alright, cool, great, a different number.
We can use the type annotation to get different types back from that function.

```{.haskell:hs}
ghci> random (mkStdGen 949488) :: (Float, StdGen)
(0.8938442,1597344447 1655838864)
ghci> random (mkStdGen 949488) :: (Bool, StdGen)
(False,1485632275 40692)
ghci> random (mkStdGen 949488) :: (Integer, StdGen)
(1691547873,1597344447 1655838864)
```

Let's make a function that simulates tossing a coin three times.
If `random` didn't return a new generator along with a random value, we'd have to make this function take three random generators as a parameter and then return coin tosses for each of them.
But that sounds wrong because if one generator can make a random value of type `Int` (which can take on a load of different values), it should be able to make three coin tosses (which can take on precisely eight combinations).
So this is where `random` returning a new generator along with a value really comes in handy.

We'll represent a coin with a simple `Bool`.
`True` is tails, `False` is heads.

```{.haskell:hs}
threeCoins :: StdGen -> (Bool, Bool, Bool)
threeCoins gen =
    let (firstCoin, newGen) = random gen
        (secondCoin, newGen') = random newGen
        (thirdCoin, newGen'') = random newGen'
    in  (firstCoin, secondCoin, thirdCoin)
```

We call `random` with the generator we got as a parameter to get a coin and a new generator.
Then we call it again, only this time with our new generator, to get the second coin.
We do the same for the third coin.
Had we called it with the same generator every time, all the coins would have had the same value and we'd only be able to get `(False, False, False)` or `(True, True, True)` as a result.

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

Notice that we didn't have to do `random gen :: (Bool, StdGen)`.
That's because we already specified that we want booleans in the type declaration of the function.
That's why Haskell can infer that we want a boolean value in this case.

So what if we want to flip four coins?
Or five?
Well, there's a function called `randoms`{.label .function} that takes a generator and returns an infinite sequence of values based on that generator.

```{.haskell:hs}
ghci> take 5 $ randoms (mkStdGen 11) :: [Int]
[-1807975507,545074951,-1015194702,-1622477312,-502893664]
ghci> take 5 $ randoms (mkStdGen 11) :: [Bool]
[True,True,True,True,False]
ghci> take 5 $ randoms (mkStdGen 11) :: [Float]
[7.904789e-2,0.62691015,0.26363158,0.12223756,0.38291094]
```

Why doesn't `randoms` return a new generator as well as a list?
We could implement the `randoms` function very easily like this:

```{.haskell:hs}
randoms' :: (RandomGen g, Random a) => g -> [a]
randoms' gen = let (value, newGen) = random gen in value:randoms' newGen
```

A recursive definition.
We get a random value and a new generator from the current generator and then make a list that has the value as its head and random numbers based on the new generator as its tail.
Because we have to be able to potentially generate an infinite amount of numbers, we can't give the new random generator back.

We could make a function that generates a finite stream of numbers and a new generator like this:

```{.haskell:hs}
finiteRandoms :: (RandomGen g, Random a, Num n) => n -> g -> ([a], g)
finiteRandoms 0 gen = ([], gen)
finiteRandoms n gen =
    let (value, newGen) = random gen
        (restOfList, finalGen) = finiteRandoms (n-1) newGen
    in  (value:restOfList, finalGen)
```

Again, a recursive definition.
We say that if we want 0 numbers, we just return an empty list and the generator that was given to us.
For any other number of random values, we first get one random number and a new generator.
That will be the head.
Then we say that the tail will be *n - 1* numbers generated with the new generator.
Then we return the head and the rest of the list joined and the final generator that we got from getting the *n - 1* random numbers.

What if we want a random value in some sort of range?
All the random integers so far were outrageously big or small.
What if we want to throw a die?
Well, we use `randomR`{.label .function} for that purpose.
It has a type of `randomR :: (RandomGen g, Random a) => (a, a) -> g -> (a, g)`, meaning that it's kind of like `random`, only it takes as its first parameter a pair of values that set the lower and upper bounds and the final value produced will be within those bounds.

```{.haskell:hs}
ghci> randomR (1,6) (mkStdGen 359353)
(6,1494289578 40692)
ghci> randomR (1,6) (mkStdGen 35935335)
(3,1250031057 40692)
```

There's also `randomRs`{.label .function}, which produces a stream of random values within our defined ranges.
Check this out:

```{.haskell:hs}
ghci> take 10 $ randomRs ('a','z') (mkStdGen 3) :: [Char]
"ndkxbvmomg"
```

Nice, looks like a super secret password or something.

You may be asking yourself, what does this section have to do with I/O anyway?
We haven't done anything concerning I/O so far.
Well, so far we've always made our random number generator manually by making it with some arbitrary integer.
The problem is, if we do that in our real programs, they will always return the same random numbers, which is no good for us.
That's why `System.Random` offers the `getStdGen`{.label .function} I/O action, which has a type of `IO StdGen`.
When your program starts, it asks the system for a good random number generator and stores that in a so-called global generator.
`getStdGen` fetches you that global random generator when you bind it to something.

Here's a simple program that generates a random string.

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

Be careful though, just performing `getStdGen` twice will ask the system for the same global generator twice.
If you do this:

```{.haskell:hs}
import System.Random

main = do
    gen <- getStdGen
    putStrLn $ take 20 (randomRs ('a','z') gen)
    gen2 <- getStdGen
    putStr $ take 20 (randomRs ('a','z') gen2)
```

you will get the same string printed out twice!
One way to get two different strings of length 20 is to set up an infinite stream and then take the first 20 characters and print them out in one line and then take the second set of 20 characters and print them out in the second line.
For this, we can use the `splitAt` function from `Data.List`, which splits a list at some index and returns a tuple that has the first part as the first component and the second part as the second component.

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

Another way is to use the `newStdGen`{.label .function} action, which splits our current random generator into two generators.
It updates the global random generator with one of them and encapsulates the other as its result.

```{.haskell:hs}
import System.Random

main = do
    gen <- getStdGen
    putStrLn $ take 20 (randomRs ('a','z') gen)
    gen' <- newStdGen
    putStr $ take 20 (randomRs ('a','z') gen')
```

Not only do we get a new random generator when we bind `newStdGen` to something, the global one gets updated as well, so if we do `getStdGen` again and bind it to something, we'll get a generator that's not the same as `gen`.

Here's a little program that will make the user guess which number it's thinking of.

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

We make a function `askForNumber`, which takes a random number generator and returns an I/O action that will prompt the user for a number and tell him if he guessed it right.
In that function, we first generate a random number and a new generator based on the generator that we got as a parameter and call them `randNumber` and `newGen`.
Let's say that the number generated was `7`.
Then we tell the user to guess which number we're thinking of.
We perform `getLine` and bind its result to `numberString`.
When the user enters `7`, `numberString` becomes `"7"`.
Next, we use `when` to check if the string the user entered is an empty string.
If it is, an empty I/O action of `return ()` is performed, which effectively ends the program.
If it isn't, the action consisting of that `do` block right there gets performed.
We use `read` on `numberString` to convert it to a number, so `number` is now `7`.

::: {.hintbox}
**Excuse me!**
If the user gives us some input here that `read` can't read (like `"haha"`), our program will crash with an ugly error message.
If you don't want your program to crash on erroneous input, use `reads`{.label .function}, which returns an empty list when it fails to read a string.
When it succeeds, it returns a singleton list with a tuple that has our desired value as one component and a string with what it didn't consume as the other.
:::

We check if the number that we entered is equal to the one generated randomly and give the user the appropriate message.
And then we call `askForNumber` recursively, only this time with the new generator that we got, which gives us an I/O action that's just like the one we performed, only it depends on a different generator and we perform it.

`main` consists of just getting a random generator from the system and calling `askForNumber` with it to get the initial action.

Here's our program in action!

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

Another way to make this same program is like this:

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

It's very similar to the previous version, only instead of making a function that takes a generator and then calls itself recursively with the new updated generator, we do all the work in `main`.
After telling the user whether they were correct in their guess or not, we update the global generator and then call `main` again.
Both approaches are valid but I like the first one more since it does less stuff in `main` and also provides us with a function that we can reuse easily.

## Bytestrings {#bytestrings}

![like normal string, only they byte ... what a pedestrian pun this is](assets/images/input-and-output/chainchomp.png){.right width=306 height=390}

Lists are a cool and useful data structure.
So far, we've used them pretty much everywhere.
There are a multitude of functions that operate on them and Haskell's laziness allows us to exchange the for and while loops of other languages for filtering and mapping over lists, because evaluation will only happen once it really needs to, so things like infinite lists (and even infinite lists of infinite lists!) are no problem for us.
That's why lists can also be used to represent streams, either when reading from the standard input or when reading from files.
We can just open a file and read it as a string, even though it will only be accessed when the need arises.

However, processing files as strings has one drawback: it tends to be slow.
As you know, `String` is a type synonym for `[Char]`.
`Char`s don't have a fixed size, because it takes several bytes to represent a character from, say, Unicode.
Furthermore, lists are really lazy.
If you have a list like `[1,2,3,4]`, it will be evaluated only when completely necessary.
So the whole list is sort of a promise of a list.
Remember that `[1,2,3,4]` is syntactic sugar for `1:2:3:4:[]`.
When the first element of the list is forcibly evaluated (say by printing it), the rest of the list `2:3:4:[]` is still just a promise of a list, and so on.
So you can think of lists as promises that the next element will be delivered once it really has to and along with it, the promise of the element after it.
It doesn't take a big mental leap to conclude that processing a simple list of numbers as a series of promises might not be the most efficient thing in the world.

That overhead doesn't bother us so much most of the time, but it turns out to be a liability when reading big files and manipulating them.
That's why Haskell has **bytestrings**.
Bytestrings are sort of like lists, only each element is one byte (or 8 bits) in size.
The way they handle laziness is also different.

Bytestrings come in two flavors: strict and lazy ones.
Strict bytestrings reside in `Data.ByteString` and they do away with the laziness completely.
There are no promises involved; a strict bytestring represents a series of bytes in an array.
You can't have things like infinite strict bytestrings.
If you evaluate the first byte of a strict bytestring, you have to evaluate it whole.
The upside is that there's less overhead because there are no thunks (the technical term for *promise*) involved.
The downside is that they're likely to fill your memory up faster because they're read into memory at once.

The other variety of bytestrings resides in `Data.ByteString.Lazy`.
They're lazy, but not quite as lazy as lists.
Like we said before, there are as many thunks in a list as there are elements.
That's what makes them kind of slow for some purposes.
Lazy bytestrings take a different approach --- they are stored in chunks (not to be confused with thunks!), each chunk has a size of 32 KiB.
So if you evaluate a byte in a lazy bytestring (by printing it or something), the first 32 KiB will be evaluated.
After that, it's just a promise for the rest of the chunks.
Lazy bytestrings are kind of like lists of strict bytestrings with a size of 32 KiB.
When you process a file with lazy bytestrings, it will be read chunk by chunk.
This is cool because it won't cause the memory usage to skyrocket and the 32 KiB probably fits neatly into your CPU's L2 cache.

If you look through the [documentation](https://hackage.haskell.org/package/bytestring/docs/Data-ByteString-Lazy.html) for `Data.ByteString.Lazy`, you'll see that it has a lot of functions that have the same names as the ones from `Data.List`, only the type signatures have `ByteString` instead of `[a]` and `Word8` instead of `a` in them.
The functions with the same names mostly act the same as the ones that work on lists.
Because the names are the same, we're going to do a qualified import in a script and then load that script into GHCi to play with bytestrings.

```{.haskell:hs}
import qualified Data.ByteString.Lazy as B
import qualified Data.ByteString as S
```

`B` has lazy bytestring types and functions, whereas `S` has strict ones.
We'll mostly be using the lazy version.

The function `pack`{.function .label} has the type signature `pack :: [Word8] -> ByteString`.
What that means is that it takes a list of bytes of type `Word8` and returns a `ByteString`.
You can think of it as taking a list, which is lazy, and making it less lazy, so that it's lazy only at 32 KiB intervals.

What's the deal with that `Word8` type?
Well, it's like `Int`, only that it has a much smaller range, namely 0-255.
It represents an 8-bit number.
And just like `Int`, it's in the `Num` typeclass.
For instance, we know that the value `5` is polymorphic in that it can act like any numeral type.
Well, it can also take the type of `Word8`.

```{.haskell:hs}
ghci> B.pack [99,97,110]
Chunk "can" Empty
ghci> B.pack [98..120]
Chunk "bcdefghijklmnopqrstuvwx" Empty
```

As you can see, you usually don't have to worry about the `Word8` too much, because the type system can make the numbers choose that type.
If you try to use a big number, like `336` as a `Word8`, it will just wrap around to `80`.

We packed only a handful of values into a `ByteString`, so they fit inside one chunk.
The `Empty` is like the `[]` for lists.

`unpack`{.label .function} is the inverse function of `pack`.
It takes a bytestring and turns it into a list of bytes.

`fromChunks`{.label .function} takes a list of strict bytestrings and converts it to a lazy bytestring.
`toChunks`{.label .function} takes a lazy bytestring and converts it to a list of strict ones.

```{.haskell:hs}
ghci> B.fromChunks [S.pack [40,41,42], S.pack [43,44,45], S.pack [46,47,48]]
Chunk "()*" (Chunk "+,-" (Chunk "./0" Empty))
```

This is good if you have a lot of small strict bytestrings and you want to process them efficiently without joining them into one big strict bytestring in memory first.

The bytestring version of `:` is called `cons`{.label .function} It takes a byte and a bytestring and puts the byte at the beginning.
It's lazy though, so it will make a new chunk even if the first chunk in the bytestring isn't full.
That's why it's better to use the strict version of `cons`, `cons'`{.label .function} if you're going to be inserting a lot of bytes at the beginning of a bytestring.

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

As you can see, `empty`{.label .function} makes an empty bytestring.
See the difference between `cons` and `cons'`?
With the `foldr`, we started with an empty bytestring and then went over the list of numbers from the right, adding each number to the beginning of the bytestring.
When we used `cons`, we ended up with one chunk for every byte, which kind of defeats the purpose.

Otherwise, the bytestring modules have a load of functions that are analogous to those in `Data.List`, including, but not limited to, `head`, `tail`, `init`, `null`, `length`, `map`, `reverse`, `foldl`, `foldr`, `concat`, `takeWhile`, `filter`, etc.

It also has functions that have the same name and behave the same as some functions found in `System.IO`, only `String`s are replaced with `ByteString`s.
For instance, the `readFile` function in `System.IO` has a type of `readFile :: FilePath -> IO String`, while the `readFile`{.label .function} from the bytestring modules has a type of `readFile :: FilePath -> IO ByteString`.
Watch out, if you're using strict bytestrings and you attempt to read a file, it will read it into memory at once!
With lazy bytestrings, it will read it into neat chunks.

Let's make a simple program that takes two filenames as command-line arguments and copies the first file into the second file.
Note that `System.Directory` already has a function called `copyFile`, but we're going to implement our own file copying function and program anyway.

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

We make our own function that takes two `FilePath`s (remember, `FilePath` is just a synonym for `String`) and returns an I/O action that will copy one file into another using bytestring.
In the `main` function, we just get the arguments and call our function with them to get the I/O action, which is then performed.

```{.plain}
$ runhaskell bytestringcopy.hs something.txt ../../something.txt
```

Notice that a program that doesn't use bytestrings could look just like this, the only difference is that we used `B.readFile` and `B.writeFile` instead of `readFile` and `writeFile`.
Many times, you can convert a program that uses normal strings to a program that uses bytestrings by just doing the necessary imports and then putting the qualified module names in front of some functions.
Sometimes, you have to convert functions that you wrote to work on strings so that they work on bytestrings, but that's not hard.

Whenever you need better performance in a program that reads a lot of data into strings, give bytestrings a try, chances are you'll get some good performance boosts with very little effort on your part.
I usually write programs by using normal strings and then convert them to use bytestrings if the performance is not satisfactory.

## Exceptions {#exceptions}

![timberr!!!!](assets/images/input-and-output/timber.png){.left width=308 height=394}

All languages have procedures, functions, and pieces of code that might fail in some way.
That's just a fact of life.
Different languages have different ways of handling those failures.
In C, we usually use some abnormal return value (like `-1` or a null pointer) to indicate that what a function returned shouldn't be treated like a normal value.
Java and C#, on the other hand, tend to use exceptions to handle failure.
When an exception is thrown, the control flow jumps to some code that we've defined that does some cleanup and then maybe re-throws the exception so that some other error handling code can take care of some other stuff.

Haskell has a very good type system.
Algebraic data types allow for types like `Maybe` and `Either` and we can use values of those types to represent results that may be there or not.
In C, returning, say, `-1` on failure is completely a matter of convention.
It only has special meaning to humans.
If we're not careful, we might treat these abnormal values as ordinary ones and then they can cause havoc and dismay in our code.
Haskell's type system gives us some much-needed safety in that aspect.
A function `a -> Maybe b` clearly indicates that it may produce a `b` wrapped in `Just` or that it may return `Nothing`.
The type is different from just plain `a -> b` and if we try to use those two functions interchangeably, the compiler will complain at us.

Despite having expressive types that support failed computations, Haskell still has support for exceptions, because they make more sense in I/O contexts.
A lot of things can go wrong when dealing with the outside world because it is so unreliable.
For instance, when opening a file, a bunch of things can go wrong.
The file might be locked, it might not be there at all or the hard disk drive or something might not be there at all.
So it's good to be able to jump to some error handling part of our code when such an error occurs.

Okay, so I/O code (i.e. impure code) can throw exceptions.
It makes sense.
But what about pure code?
Well, it can throw exceptions too.
Think about the `div` and `head` functions.
They have types of `(Integral a) => a -> a -> a` and `[a] -> a`, respectively.
No `Maybe` or `Either` in their return type and yet they can both fail!
`div` explodes in your face if you try to divide by zero and `head` throws a tantrum when you give it an empty list.

```{.haskell:hs}
ghci> 4 `div` 0
*** Exception: divide by zero
ghci> head []
*** Exception: Prelude.head: empty list
```

![Stop right there, criminal scum! Nobody breaks the law on my watch! Now pay your fine or it's off to jail.](assets/images/input-and-output/police.png){width=241 height=328 .left}

Pure code can throw exceptions, but they can only be caught in the I/O part of our code (when we're inside a `do` block that goes into `main`).
That's because you don't know when (or if) anything will be evaluated in pure code, because it is lazy and doesn't have a well-defined order of execution, whereas I/O code does.

Earlier, we talked about how we should spend as little time as possible in the I/O part of our program.
The logic of our program should reside mostly within our pure functions, because their results are dependent only on the parameters that the functions are called with.
When dealing with pure functions, you only have to think about what a function returns, because it can't do anything else.
This makes your life easier.
Even though doing some logic in I/O is necessary (like opening files and the like), it should preferably be kept to a minimum.
Pure functions are lazy by default, which means that we don't know when they will be evaluated and that it really shouldn't matter.
However, once pure functions start throwing exceptions, it matters when they are evaluated.
That's why we can only catch exceptions thrown from pure functions in the I/O part of our code.
And that's bad, because we want to keep the I/O part as small as possible.
However, if we don't catch them in the I/O part of our code, our program crashes.
The solution?
Don't mix exceptions and pure code.
Take advantage of Haskell's powerful type system and use types like `Either` and `Maybe` to represent results that may have failed.

That's why we'll just be looking at how to use I/O exceptions for now.
I/O exceptions are exceptions that are caused when something goes wrong while we are communicating with the outside world in an I/O action that's part of `main`.
For example, we can try opening a file and then it turns out that the file has been deleted or something.
Take a look at this program that opens a file whose name is given to it as a command line argument and tells us how many lines the file has.

```{.haskell:hs}
import System.Environment
import System.IO

main = do (fileName:_) <- getArgs
          contents <- readFile fileName
          putStrLn $ "The file has " ++ show (length (lines contents)) ++ " lines!"
```

A very simple program.
We perform the `getArgs` I/O action and bind the first string in the list that it yields to `fileName`.
Then we call the contents of the file with that name `contents`.
Lastly, we apply `lines` to those contents to get a list of lines and then we get the length of that list and give it to `show` to get a string representation of that number.
It works as expected, but what happens when we give it the name of a file that doesn't exist?

```{.plain}
$ runhaskell linecount.hs i_dont_exist.txt
linecount.hs: i_dont_exist.txt: openFile: does not exist (No such file or directory)
```

Aha, we get an error from GHC, telling us that the file does not exist.
Our program crashes.
What if we wanted to print out a nicer message if the file doesn't exist?
One way to do that is to check if the file exists before trying to open it by using the `doesFileExist`{.label .function} function from `System.Directory`.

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

We did `fileExists <- doesFileExist fileName` because `doesFileExist` has a type of `doesFileExist :: FilePath -> IO Bool`, which means that it returns an I/O action that has as its result a boolean value which tells us if the file exists.
We can't just use `doesFileExist` in an `if` expression directly.

Another solution here would be to use exceptions.
It's perfectly acceptable to use them in this context.
A file not existing is an exception that arises from I/O, so catching it in I/O is fine and dandy.

To deal with this by using exceptions, we're going to take advantage of the `catch`{.label .function} function from `System.IO.Error`.
Its type is `catch :: IO a -> (IOError -> IO a) -> IO a`.
It takes two parameters.
The first one is an I/O action.
For instance, it could be an I/O action that tries to open a file.
The second one is the so-called handler.
If the first I/O action passed to `catch` throws an I/O exception, that exception gets passed to the handler, which then decides what to do.
So the final result is an I/O action that will either act the same as the first parameter or it will do what the handler tells it if the first I/O action throws an exception.

![non sequitor](assets/images/input-and-output/puppy.png){.right width=334 height=240}

If you're familiar with *try-catch* blocks in languages like Java or Python, the `catch` function is similar to them.
The first parameter is the thing to try, kind of like the stuff in the *try* block in other, imperative languages.
The second parameter is the handler that takes an exception, just like most *catch* blocks take exceptions that you can then examine to see what happened.
The handler is invoked if an exception is thrown.

The handler takes a value of type `IOError`, which is a value that signifies that an I/O exception occurred.
It also carries information regarding the type of the exception that was thrown.
How this type is implemented depends on the implementation of the language itself, which means that we can't inspect values of the type `IOError` by pattern matching against them, just like we can't pattern match against values of type <code>IO *something*</code>.
We can use a bunch of useful predicates to find out stuff about values of type `IOError` as we'll learn in a second.

So let's put our new friend `catch` to use!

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

First of all, you'll see that put backticks around it so that we can use it as an infix function, because it takes two parameters.
Using it as an infix function makes it more readable.
So ``toTry `catch` handler`` is the same as `catch toTry handler`, which fits well with its type.
`toTry` is the I/O action that we try to carry out and `handler` is the function that takes an `IOError` and returns an action to be carried out in case of an exception.

Let's give this a go:

```{.plain}
$ runhaskell count_lines.hs i_exist.txt
The file has 3 lines!

$ runhaskell count_lines.hs i_dont_exist.txt
Whoops, had some trouble!
```

In the handler, we didn't check to see what kind of `IOError` we got.
We just say `"Whoops, had some trouble!"` for any kind of error.
Just catching all types of exceptions in one handler is bad practice in Haskell just like it is in most other languages.
What if some other exception happens that we don't want to catch, like us interrupting the program or something?
That's why we're going to do the same thing that's usually done in other languages as well: we'll check to see what kind of exception we got.
If it's the kind of exception we're waiting to catch, we do our stuff.
If it's not, we throw that exception back into the wild.
Let's modify our program to catch only the exceptions caused by a file not existing.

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

Everything stays the same except the handler, which we modified to only catch a certain group of I/O exceptions.
Here we used two new functions from `System.IO.Error` --- `isDoesNotExistError`{.label .function} and `ioError`{.label .function}.
`isDoesNotExistError` is a predicate over `IOError`s, which means that it's a function that takes an `IOError` and returns a `True` or `False`, meaning it has a type of `isDoesNotExistError :: IOError -> Bool`.
We use it on the exception that gets passed to our handler to see if it's an error caused by a file not existing.
We use [guard](syntax-in-functions.html#guards-guards) syntax here, but we could have also used an *if else*.
If it's not caused by a file not existing, we re-throw the exception that was passed by the handler with the `ioError` function.
It has a type of `ioError :: IOException -> IO a`, so it takes an `IOError` and produces an I/O action that will throw it.
The I/O action has a type of `IO a`, because it never actually yields a result, so it can act as <code>IO *anything*</code>.

So if the exception thrown in the `toTry` I/O action that we glued together with a `do` block isn't caused by a file not existing, ``toTry `catch` handler`` will catch that and then re-throw it.
Pretty cool, huh?

There are several predicates that act on `IOError` and if a guard doesn't evaluate to `True`, evaluation falls through to the next guard.
The predicates that act on `IOError` are:

* `isAlreadyExistsError`{.function .label}
* `isDoesNotExistError`{.function .label}
* `isAlreadyInUseError`{.function .label}
* `isFullError`{.function .label}
* `isEOFError`{.function .label}
* `isIllegalOperation`{.function .label}
* `isPermissionError`{.function .label}
* `isUserError`{.function .label}

Most of these are pretty self-explanatory.
`isUserError` evaluates to `True` when we use the function `userError`{.label .function} to make the exception, which is used for making exceptions from our code and equipping them with a string.
For instance, you can do `ioError $ userError "remote computer unplugged!"`, although it's preferred you use types like `Either` and `Maybe` to express possible failure instead of throwing exceptions yourself with `userError`.

So you could have a handler that looks something like this:

```{.haskell:hs}
handler :: IOError -> IO ()
handler e
    | isDoesNotExistError e = putStrLn "The file doesn't exist!"
    | isFullError e = freeSomeSpace
    | isIllegalOperation e = notifyCops
    | otherwise = ioError e
```

Where `notifyCops` and `freeSomeSpace` are some I/O actions that you define.
Be sure to re-throw exceptions if they don't match any of your criteria, otherwise you're causing your program to fail silently in some cases where it shouldn't.

`System.IO.Error` also exports functions that enable us to ask our exceptions for some attributes, like what the handle of the file that caused the error is, or what the filename is.
These start with `ioe` and you can see a [full list of them](https://hackage.haskell.org/package/base/docs/System-IO-Error.html#g:3) in the documentation.
Say we want to print the filename that caused our error.
We can't print the `fileName` that we got from `getArgs`, because only the `IOError` is passed to the handler and the handler doesn't know about anything else.
A function depends only on the parameters it was called with.
That's why we can use the `ioeGetFileName`{.label .function} function, which has a type of `ioeGetFileName :: IOError -> Maybe FilePath`.
It takes an `IOError` as a parameter and maybe returns a `FilePath` (which is just a type synonym for `String`, remember, so it's kind of the same thing).
Basically, what it does is it extracts the file path from the `IOError`, if it can.
Let's modify our program to print out the file path that's responsible for the exception occurring.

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

In the guard where `isDoesNotExistError` is `True`, we used a `case` expression to call `ioeGetFileName` with `e` and then pattern match against the `Maybe` value that it returned.
Using `case` expressions is commonly used when you want to pattern match against something without bringing in a new function.

You don't have to use one handler to `catch` exceptions in your whole I/O part.
You can just cover certain parts of your I/O code with `catch` or you can cover several of them with `catch` and use different handlers for them, like so:

```{.haskell:hs}
main = do toTry `catch` handler1
          thenTryThis `catch` handler2
          launchRockets
```

Here, `toTry` uses `handler1` as the handler and `thenTryThis` uses `handler2`.
`launchRockets` isn't a parameter to `catch`, so whichever exceptions it might throw will likely crash our program, unless `launchRockets` uses `catch` internally to handle its own exceptions.
Of course `toTry`, `thenTryThis` and `launchRockets` are I/O actions that have been glued together using `do` syntax and hypothetically defined somewhere else.
This is kind of similar to *try-catch* blocks of other languages, where you can surround your whole program in a single *try-catch* or you can use a more fine-grained approach and use different ones in different parts of your code to control what kind of error handling happens where.

Now you know how to deal with I/O exceptions!
Throwing exceptions from pure code and dealing with them hasn't been covered here, mainly because, like we said, Haskell offers much better ways to indicate errors than reverting to I/O to catch them.
Even when gluing together I/O actions that might fail, I prefer to have their type be something like `IO (Either a b)`, meaning that they're normal I/O actions but the result that they yield when performed is of type `Either a b`, meaning it's either `Left a` or `Right b`.

