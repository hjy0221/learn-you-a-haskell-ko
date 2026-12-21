---
chapter: 3
title: "타입과 타입 클래스"
---

## 타입을 믿으세요 {#believe-the-type}

![음메](assets/images/types-and-typeclasses/cow.png){.left width=180 height=127}

앞서 Haskell에는 정적 타입 시스템이 있다고 언급했습니다.
모든 표현식의 타입을 컴파일 시점에 알 수 있어서 더 안전한 코드를 작성할 수 있습니다.
불리언 값을 어떤 숫자로 나누려고 하는 프로그램을 작성하면 컴파일조차 되지 않습니다.
이는 프로그램이 실행 중에 중단되는 것보다 컴파일 시점에 그런 오류를 잡는 편이 더 좋기 때문입니다.
Haskell에서는 모든 것에 타입이 있으므로 컴파일러가 컴파일하기 전에 프로그램에 대해 상당히 많은 것을 추론할 수 있습니다.

Java나 Pascal과 달리 Haskell에는 타입 추론(type inference)이 있습니다.
숫자를 적을 때 Haskell에 그것이 숫자라고 알려 줄 필요는 없습니다.
Haskell이 스스로 *추론*할 수 있기 때문에 무언가를 할 때마다 함수나 표현식의 타입을 명시할 필요가 없습니다.
지금까지 타입을 아주 피상적으로만 살펴보면서 Haskell의 몇 가지 기초를 다루었습니다.
하지만 타입 시스템을 이해하는 것은 Haskell을 배우는 데 매우 중요한 부분입니다.

타입은 모든 표현식이 갖는 일종의 꼬리표입니다.
표현식이 어느 종류의 값에 속하는지 알려 줍니다.
예를 들어 표현식 `True`는 불리언이고 `"hello"`는 문자열입니다.

이제 GHCi를 사용해 몇 가지 표현식의 타입을 살펴보겠습니다.
`:t` 명령을 사용하면 됩니다. 뒤에 유효한 표현식을 적으면 그 타입을 알려 줍니다.
한번 실행해 봅시다.

```{.haskell: .ghci}
ghci> :t 'a'
'a' :: Char
ghci> :t True
True :: Bool
ghci> :t "HELLO!"
"HELLO!" :: [Char]
ghci> :t (True, 'a')
(True, 'a') :: (Bool, Char)
ghci> :t 4 == 5
4 == 5 :: Bool
```

![폭탄](assets/images/types-and-typeclasses/bomb.png){.right width=171 height=144}
표현식에 대해 `:t`를 실행하면 표현식 뒤에 `::`과 해당 타입을 출력한다는 것을 알 수 있습니다.
`::`은 "~ 타입을 갖는다"라고 읽습니다.
명시적인 타입 이름은 항상 첫 글자가 대문자입니다.
`'a'`는 보아하니 `Char` 타입을 갖습니다.
*문자(character)*를 의미한다는 사실을 어렵지 않게 추측할 수 있습니다.
`True`은 `Bool` 타입입니다.
말이 되죠.
그런데 이건 무엇일까요?
`"HELLO!"`의 타입을 조사하니 `[Char]`이 나옵니다.
대괄호는 리스트를 나타냅니다.
따라서 *문자의 리스트*라고 읽습니다.
리스트와 달리 튜플은 각 길이마다 고유한 타입이 있습니다.
그래서 `(True, 'a')`이라는 표현식은 `(Bool, Char)` 타입을 가지지만 `('a','b','c')` 같은 표현식은 `(Char, Char, Char)` 타입을 가집니다.
`4 == 5`은 항상 `False`을 반환하므로 타입이 `Bool`입니다.

함수도 타입을 갖습니다.
직접 함수를 작성할 때 명시적인 타입 선언을 부여할 수 있습니다.
일반적으로 아주 짧은 함수를 작성하는 경우를 제외하면 좋은 습관으로 여겨집니다.
이제부터 우리가 만드는 모든 함수에 타입 선언을 붙이겠습니다.
앞에서 문자열을 필터링하여 대문자만 남겼던 리스트 컴프리헨션을 기억하나요?
타입 선언을 추가하면 다음과 같습니다.

```{.haskell:hs}
removeNonUppercase :: [Char] -> [Char]
removeNonUppercase st = [ c | c <- st, c `elem` ['A'..'Z']]
```

`removeNonUppercase`의 타입은 `[Char] -> [Char]`입니다. 즉 문자열을 받아 문자열을 반환하는 함수라는 뜻입니다.
문자열 하나를 매개변수로 받아 다른 문자열을 결과로 반환하기 때문입니다.
`[Char]` 타입은 `String`과 같은 의미이므로 `removeNonUppercase :: String -> String`이라고 쓰는 것이 더 명확합니다.
컴파일러가 스스로 문자열에서 문자열로 가는 함수임을 추론할 수 있으므로 이 함수에 타입 선언을 붙일 필요는 없었지만, 어쨌든 붙였습니다.
그런데 매개변수를 여러 개 받는 함수의 타입은 어떻게 작성할까요?
정수 세 개를 받아 더하는 간단한 함수입니다:

```{.haskell:hs}
addThree :: Int -> Int -> Int -> Int
addThree x y z = x + y + z
```

매개변수는 `->`로 구분되며 매개변수와 반환 타입 사이에 특별한 구분이 없습니다.
반환 타입은 선언의 마지막 항목이고 앞의 세 항목은 매개변수 타입입니다.
나중에 반환 타입과 매개변수를 `Int, Int, Int -> Int` 같은 방법으로 더 명시적으로 구분하지 않고 모두 `->`로 구분하는 이유를 알아보겠습니다.

함수에 타입 선언을 붙이고 싶지만 어떤 타입이어야 할지 확신이 없다면 일단 타입 선언 없이 함수를 작성한 다음 `:t`로 확인하면 됩니다.
함수도 표현식이므로 `:t`가 문제없이 동작합니다.

흔히 사용하는 몇 가지 타입을 살펴봅시다.

`Int`{.label .type}는 정수(integer)를 뜻합니다.
정수 값에 사용됩니다.
`7`는 `Int`일 수 있지만 `7.2`는 정수일 수 없습니다.
`Int`는 범위가 제한되어 있으므로 최솟값과 최댓값이 존재합니다.
보통 32비트 머신에서 가능한 `Int`의 최댓값은 2147483647이며 최솟값은 -2147483648입니다.

`Integer`{.label .type}는, 음... 역시 정수를 뜻합니다.
가장 큰 차이는 범위가 제한되어 있지 않아서 정말로 아주 큰 숫자를 표현하는 데 사용할 수 있다는 점입니다.
정말 큰 숫자 말입니다.
하지만 `Int`가 더 효율적입니다.

```{.haskell:hs}
factorial :: Integer -> Integer
factorial n = product [1..n]
```

```{.haskell: .ghci}
ghci> factorial 50
30414093201713378043612608166064768844377641568960512000000000000
```

`Float`{.label .type}는 단정밀도 실수 부동소수점 타입입니다.

```{.haskell:hs}
circumference :: Float -> Float
circumference r = 2 * pi * r
```

```{.haskell: .ghci}
ghci> circumference 4.0
25.132742
```

`Double`{.label .type}은 배정밀도 실수 부동소수점 타입입니다!

```{.haskell:hs}
circumference' :: Double -> Double
circumference' r = 2 * pi * r
```

```{.haskell: .ghci}
ghci> circumference' 4.0
25.132741228718345
```

`Bool`{.label .type}은 불리언 타입입니다.
`True`와 `False`라는 두 값만 가질 수 있습니다.

`Char`{.label .type}는 문자를 나타냅니다.
작은따옴표로 표시합니다.
문자 리스트는 문자열입니다.

튜플도 타입이지만 그 길이와 구성 요소의 타입에 따라 달라집니다. 따라서 이론적으로 무한히 많은 튜플 타입이 존재하며, 이 튜토리얼에서 전부 다루기에는 너무 많습니다.
빈 튜플인 `()`{.label .type}도 타입이며 오직 하나의 값 `()`만 가질 수 있다는 점에 유의하세요.

## 타입 변수 {#type-variables}

`head` 함수의 타입은 무엇일 것 같나요?
`head`는 어떤 타입의 리스트든 받아 첫 번째 원소를 반환하는데, 그렇다면 어떤 타입일까요?
확인해 봅시다!

```{.haskell: .ghci}
ghci> :t head
head :: [a] -> a
```

![상자](assets/images/types-and-typeclasses/box.png){.left width=130 height=93}
흠!
여기 있는 `a`는 무엇일까요?
타입인가요?
앞서 타입은 대문자로 시작한다고 했으므로 정확히 말해 타입 이름은 아닙니다.
대문자로 시작하지 않으므로 사실 **타입 변수(type variable)**입니다.
이는 `a`가 어떤 타입이든 될 수 있다는 뜻입니다.
다른 언어의 제네릭과 매우 비슷하지만 Haskell에서는 훨씬 강력합니다. 함수가 타입의 특정 동작을 사용하지 않는다면 아주 일반적인 함수를 쉽게 작성할 수 있기 때문입니다.
타입 변수를 가진 함수를 **다형적 함수(polymorphic function)**라고 부릅니다.
`head`의 타입 선언은 어떤 타입의 리스트든 받아 해당 타입의 원소 하나를 반환한다고 나타냅니다.

타입 변수는 한 글자보다 긴 이름을 사용할 수도 있지만 보통 a, b, c, d 등의 이름을 붙입니다.

`fst`을 기억하시나요?
쌍의 첫 번째 구성 요소를 반환합니다.
타입을 조사해 봅시다.

```{.haskell: .ghci}
ghci> :t fst
fst :: (a, b) -> a
```

`fst`가 두 타입의 값을 담은 튜플을 받아 쌍의 첫 번째 구성 요소와 같은 타입의 원소를 반환하는 것을 볼 수 있습니다.
그래서 어떤 두 타입을 담은 쌍에든 `fst`를 사용할 수 있습니다.
`a`와 `b`가 서로 다른 타입 변수라고 해서 반드시 실제 타입까지 달라야 하는 것은 아니라는 점에 유의하세요.
첫 번째 구성 요소의 타입과 반환값의 타입이 같다는 사실만을 나타냅니다.

## 타입 클래스 기초 {#typeclasses-101}

![클래스](assets/images/types-and-typeclasses/classes.png){.right width=210 height=158}

타입 클래스(typeclass)는 어떤 동작을 정의하는 일종의 인터페이스입니다.
어떤 타입이 타입 클래스에 속한다면 타입 클래스가 기술하는 동작을 지원하고 구현한다는 뜻입니다.
객체 지향 프로그래밍(OOP)에서 넘어온 많은 사람이 타입 클래스를 객체 지향 언어의 클래스와 비슷하다고 생각해 혼동합니다.
하지만 그렇지 않습니다.
Java의 인터페이스와 비슷하되 더 강력한 것이라고 생각해도 됩니다.

`==` 함수의 타입 시그니처는 무엇일까요?

```{.haskell: .ghci}
ghci> :t (==)
(==) :: (Eq a) => a -> a -> Bool
```

::: {.hintbox}
**참고**: 동등성 연산자 `==`은 함수입니다.
`+`, `*`, `-`, `/` 및 거의 모든 연산자 역시 함수입니다.
함수 이름이 특수 문자로만 구성되어 있다면 기본적으로 중위 함수로 간주됩니다.
그 타입을 조사하거나 다른 함수에 인수로 전달하거나 전위 함수로 호출하려면 괄호로 감싸야 합니다.
:::

흥미롭네요.
새로운 기호 `=>`를 볼 수 있습니다.
`=>` 기호 앞에 있는 모든 것을 **클래스 제약(class constraint)**이라고 부릅니다.
앞의 타입 선언은 이렇게 읽을 수 있습니다. 동등성 함수는 같은 타입의 두 값을 받아 `Bool`을 반환합니다.
두 값의 타입은 `Eq` 클래스의 멤버여야 합니다(이것이 클래스 제약입니다).

`Eq` 타입 클래스는 동등성을 검사하기 위한 인터페이스를 제공합니다.
같은 타입의 두 값에 대해 동등성을 검사하는 것이 의미 있는 모든 타입은 `Eq` 클래스에 속해야 합니다.
IO(입출력을 다루는 타입)와 함수를 제외한 표준 Haskell 타입은 모두 `Eq` 타입 클래스에 속합니다.

`elem` 함수는 `(Eq a) => a -> [a] -> Bool` 타입을 갖습니다. 리스트에서 찾으려는 값이 있는지 확인하기 위해 `==`를 사용하기 때문입니다.

몇 가지 기본 타입 클래스를 살펴봅시다:

`Eq`{.label .class}는 동등성 검사를 지원하는 타입에 사용됩니다.
이 클래스의 멤버가 구현하는 함수는 `==`와 `/=`입니다.
따라서 함수의 타입 변수에 `Eq` 클래스 제약이 있다면, 함수 정의에서 `==` 또는 `/=` 등을 사용할 수 있습니다.
앞서 언급한 타입들은 함수를 제외하면 모두 `Eq`에 속하므로 동등성 검사가 가능합니다.

```{.haskell: .ghci}
ghci> 5 == 5
True
ghci> 5 /= 5
False
ghci> 'a' == 'a'
True
ghci> "Ho Ho" == "Ho Ho"
True
ghci> 3.432 == 3.432
True
```

`Ord`{.label .class}는 순서가 있는 타입을 위한 것입니다.

```{.haskell: .ghci}
ghci> :t (>)
(>) :: (Ord a) => a -> a -> Bool
```

지금까지 다룬 타입은 함수를 제외하면 모두 `Ord`에 속합니다.
`Ord`는 `>`, `<`, `>=`, `<=` 등의 표준 비교 함수를 포함합니다.
`compare` 함수는 `Ord`의 인스턴스(instance)인 같은 타입의 값 두 개를 받아 순서 관계를 반환합니다.
`Ordering`{.label .type}은 `GT`, `LT` 또는 `EQ`일 수 있는 타입이며 각각 *크다*, *작다*, *같다*라는 뜻입니다.

`Ord`의 멤버가 되려면 먼저 명망 높고 배타적인 `Eq` 클럽에 가입해야 합니다.

```{.haskell: .ghci}
ghci> "Abrakadabra" < "Zebra"
True
ghci> "Abrakadabra" `compare` "Zebra"
LT
ghci> 5 >= 2
True
ghci> 5 `compare` 3
GT
```

`Show`{.label .class}의 멤버는 문자열로 표현할 수 있습니다.
지금까지 다룬 타입은 함수를 제외하면 모두 `Show`에 속합니다.
`Show` 타입 클래스를 다루는 가장 많이 사용되는 함수는 `show`입니다.
타입이 `Show`의 멤버인 값을 받아 문자열로 표현해 줍니다.

```{.haskell: .ghci}
ghci> show 3
"3"
ghci> show 5.334
"5.334"
ghci> show True
"True"
```

`Read`{.label .class}는 `Show`와 어느 정도 반대되는 타입 클래스입니다.
`read` 함수는 문자열을 받아 `Read`의 멤버인 타입의 값을 반환합니다.

```{.haskell: .ghci}
ghci> read "True" || False
True
ghci> read "8.2" + 3.8
12.0
ghci> read "5" - 2
3
ghci> read "[1,2,3,4]" ++ [3]
[1,2,3,4,3]
```

지금까지는 잘 동작합니다.
지금까지 다룬 타입들이 역시 이 타입 클래스에 속합니다.
하지만 그저 `read "4"`만 실행하면 어떻게 될까요?

```{.haskell: .ghci}
ghci> read "4"
<interactive>:1:0:
    Ambiguous type variable `a' in the constraint:
      `Read a' arising from a use of `read' at <interactive>:1:0-7
    Probable fix: add a type signature that fixes these type variable(s)
```

GHCi가 말하는 것은 우리가 어떤 반환값을 원하는지 모르겠다는 것입니다.
앞선 `read`의 사용에서는 그 결과로 나중에 무언가를 했다는 점을 기억하세요.
그렇게 해서 GHCi는 우리가 `read`에서 어떤 종류의 결과를 원하는지 추론할 수 있었습니다.
결과를 불리언으로 사용했다면 `Bool`을 반환해야 한다는 것을 알았습니다.
하지만 이제는 어떤 `Read` 클래스에 속하는 타입을 원한다는 것만 알 뿐 구체적으로 어느 타입인지는 모릅니다.
`read`의 타입 시그니처를 살펴봅시다.

```{.haskell: .ghci}
ghci> :t read
read :: (Read a) => String -> a
```

보이죠?
`Read`에 속하는 타입의 값을 반환하지만, 나중에 어떤 식으로든 사용하지 않으면 그 타입을 알 방법이 없습니다.
그래서 명시적인 **타입 어노테이션(type annotation)**을 사용할 수 있습니다.
타입 어노테이션은 표현식의 타입이 무엇이어야 하는지 명시적으로 나타내는 방법입니다.
표현식 끝에 `::`을 붙인 다음 타입을 지정하면 됩니다.
보세요:

```{.haskell: .ghci}
ghci> read "5" :: Int
5
ghci> read "5" :: Float
5.0
ghci> (read "5" :: Float) * 4
20.0
ghci> read "[1,2,3,4]" :: [Int]
[1,2,3,4]
ghci> read "(3, 'a')" :: (Int, Char)
(3, 'a')
```

대부분의 표현식은 컴파일러가 스스로 타입을 추론할 수 있습니다.
그러나 때때로 컴파일러는 `Int` 타입의 값과 `Float` 타입의 값 중 어느 것을 반환해야 할지, `read "5"` 같은 표현식에 대해서는 알 수 없습니다.
타입이 무엇인지 확인하려면 Haskell은 실제로 `read "5"`를 평가해야 할 것입니다.
하지만 Haskell은 정적 타입 언어이므로 코드가 컴파일되기 전에(GHCi의 경우 평가되기 전에) 모든 타입을 알아야 합니다.
따라서 Haskell에게 이렇게 알려 주어야 합니다. "이봐, 혹시 모르겠다면 이 표현식은 이 타입이어야 해!"

`Enum`{.label .class}의 멤버는 순차적으로 순서가 정해진 타입입니다. 즉 열거할 수 있습니다.
`Enum` 타입 클래스의 주된 장점은 그 타입들을 리스트 범위에 사용할 수 있다는 것입니다.
다음 값과 이전 값도 정의되어 있으며 `succ`와 `pred` 함수를 이용해 구할 수 있습니다.
이 클래스에 속하는 타입은 `()`, `Bool`, `Char`, `Ordering`, `Int`, `Integer`, `Float`, `Double`입니다.

```{.haskell: .ghci}
ghci> ['a'..'e']
"abcde"
ghci> [LT .. GT]
[LT,EQ,GT]
ghci> [3 .. 5]
[3,4,5]
ghci> succ 'B'
'C'
```

`Bounded`{.label .class}의 멤버는 상한과 하한을 가집니다.

```{.haskell: .ghci}
ghci> minBound :: Int
-2147483648
ghci> maxBound :: Char
'\1114111'
ghci> maxBound :: Bool
True
ghci> minBound :: Bool
False
```

`minBound`과 `maxBound`는 `(Bounded a) => a` 타입을 가진다는 점에서 흥미롭습니다.
어떤 의미에서는 다형적 상수입니다.

튜플의 구성 요소들이 `Bounded`에 속한다면 튜플도 `Bounded`에 속합니다.

```{.haskell: .ghci}
ghci> maxBound :: (Bool, Int, Char)
(True,2147483647,'\1114111')
```

`Num`{.label .class}은 수치 타입 클래스입니다.
그 멤버는 숫자처럼 동작할 수 있는 성질을 지닙니다.
어떤 숫자의 타입을 조사해 봅시다.

```{.haskell: .ghci}
ghci> :t 20
20 :: (Num t) => t
```

정수 리터럴도 다형적 상수임을 알 수 있습니다.
`Num` 타입 클래스의 멤버인 어떤 타입으로든 동작할 수 있습니다.

```{.haskell: .ghci}
ghci> 20 :: Int
20
ghci> 20 :: Integer
20
ghci> 20 :: Float
20.0
ghci> 20 :: Double
20.0
```

이들은 `Num` 타입 클래스에 속하는 타입입니다.
`*`의 타입을 조사하면 모든 숫자 타입을 받아들인다는 것을 알 수 있습니다.

```{.haskell: .ghci}
ghci> :t (*)
(*) :: (Num a) => a -> a -> a
```

같은 타입의 두 숫자를 받아 해당 타입의 숫자를 반환합니다.
따라서 `(5 :: Int) * (6 :: Integer)`는 타입 오류를 일으키는 반면 `5 * (6 :: Integer)`는 제대로 동작해 `Integer`을 생성합니다. `5`가 `Integer` 또는 `Int`처럼 동작할 수 있기 때문입니다.

`Num`에 가입하려면 타입은 이미 `Show`와 `Eq`와 친구여야 합니다.

`Integral`{.class .label} 역시 수치 타입 클래스입니다.
`Num`은 실수와 정수를 포함하는 모든 숫자를 포함하지만, `Integral`은 정수만 포함합니다.
이 타입 클래스에는 `Int`와 `Integer`가 속합니다.

`Floating`{.class .label}은 부동소수점 수만 포함합니다. 즉 `Float`와 `Double`입니다.

숫자를 다룰 때 매우 유용한 함수가 `fromIntegral`{.label .function}입니다.
타입 선언은 `fromIntegral :: (Num b, Integral a) => a -> b`입니다.
타입 시그니처를 보면 정수를 받아 더 일반적인 숫자로 변환한다는 것을 알 수 있습니다.
정수 타입과 부동소수점 타입이 잘 어울려 동작하기를 원할 때 유용합니다.
예를 들어 `length` 함수의 타입 선언은 `length :: [a] -> Int`이며, `(Num b) => length :: [a] -> b` 같은 더 일반적인 타입이 아닙니다.
리스트의 길이를 얻은 다음 `3.2`에 더하려고 하면 오류가 발생합니다. `Int`와 부동소수점 수를 더하려고 했기 때문입니다.
이를 해결하려면 `fromIntegral (length [1,2,3,4]) + 3.2`처럼 작성하면 잘 동작합니다.

`fromIntegral`의 타입 시그니처에는 여러 클래스 제약이 있다는 데 주목하세요.
이는 완전히 유효하며, 보이는 것처럼 괄호 안에서 클래스 제약을 쉼표로 구분합니다.

