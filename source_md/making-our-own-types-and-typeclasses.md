---
chapter: 8
title: "직접 만드는 타입과 타입 클래스"
---

이전 장들에서는 하스켈의 기존 타입과 타입 클래스 몇 가지를 다뤘습니다.
이번 장에서는 직접 만들고 사용에 활용하는 방법을 배웁니다!

## 대수적 자료형 소개 {#algebraic-data-types}

지금까지 많은 자료형을 만났습니다.
`Bool`, `Int`, `Char`, `Maybe` 등입니다.
하지만 직접 만드는 방법은 무엇일까요?
한 가지 방법은 `data` 키워드를 사용해 타입을 정의하는 것입니다.
표준 라이브러리에서 `Bool` 타입이 어떻게 정의되는지 살펴봅시다.

```{.haskell:hs}
data Bool = False | True
```

`data`는 새로운 자료형을 정의한다는 뜻입니다.
`=` 앞부분은 타입을 나타내며, 여기서는 `Bool`입니다.
`=` 뒤부분들은 **값 생성자**입니다.
이 타입이 가질 수 있는 서로 다른 값들을 지정합니다.
`|`는 *또는*이라고 읽습니다.
따라서 `Bool` 타입은 `True` 또는 `False` 값을 가질 수 있다고 읽을 수 있습니다.
타입 이름과 값 생성자 모두 대문자로 시작해야 합니다.

비슷한 방식으로 `Int` 타입이 다음처럼 정의된다고 생각할 수 있습니다.

```{.haskell:hs}
data Int = -2147483648 | -2147483647 | ... | -1 | 0 | 1 | 2 | ... | 2147483647
```

![caveman](assets/images/making-our-own-types-and-typeclasses/caveman.png){.left width=220 height=215}

처음과 마지막 값 생성자는 `Int`이 가질 수 있는 최솟값과 최댓값입니다.
실제로 이렇게 정의되지는 않습니다. 수많은 숫자들을 생략해서 줄임표가 있으며 설명을 위한 예제일 뿐입니다.

이제 하스켈에서 도형을 어떻게 표현할지 생각해 봅시다.
한 가지 방법은 튜플을 사용하는 것입니다.
원은 `(43.1, 55.0, 10.4)`로 나타낼 수 있고 첫 번째와 두 번째 필드는 원의 중심 좌표이며 세 번째는 반지름입니다.
괜찮아 보이지만 이는 3차원 벡터나 다른 무엇이든 나타낼 수 있습니다.
더 좋은 해결책은 도형을 표현하는 자체 타입을 만드는 것입니다.
도형은 원 또는 직사각형일 수 있다고 합시다.
다음과 같습니다.

```{.haskell:hs}
data Shape = Circle Float Float Float | Rectangle Float Float Float Float
```

이것은 무엇일까요?
다음처럼 생각해 보세요.
`Circle` 값 생성자는 부동소수점 수를 받는 필드를 세 개 가집니다.
값 생성자를 작성할 때 뒤에 타입을 추가할 수 있고 그 타입들은 생성자가 포함할 값들을 정의합니다.
여기서 첫 두 필드는 중심 좌표이고 세 번째는 반지름입니다.
`Rectangle` 값 생성자는 부동소수점 수를 받아들이는 네 개의 필드가 있습니다.
첫 두 개는 왼쪽 위 모서리의 좌표이고 나머지 두 개는 오른쪽 아래 모서리의 좌표입니다.

필드라고 했지만 사실 매개변수를 뜻합니다.
값 생성자는 실제로 자료형의 값을 최종적으로 반환하는 함수입니다.
이 두 값 생성자의 타입 시그니처를 살펴봅시다.

```{.haskell:hs}
ghci> :t Circle
Circle :: Float -> Float -> Float -> Shape
ghci> :t Rectangle
Rectangle :: Float -> Float -> Float -> Float -> Shape
```

멋지군요. 값 생성자는 다른 것과 마찬가지로 함수입니다.
누가 상상했을까요?
도형을 받아 넓이를 반환하는 함수를 만들겠습니다.

```{.haskell:hs}
surface :: Shape -> Float
surface (Circle _ _ r) = pi * r ^ 2
surface (Rectangle x1 y1 x2 y2) = (abs $ x2 - x1) * (abs $ y2 - y1)
```

우선 주목할 것은 타입 선언입니다.
함수가 도형을 받아 부동소수점 수를 반환한다고 합니다.
`Circle`가 타입이 아니라 `Shape`가 타입이므로 `Circle -> Float`의 타입 선언을 작성할 수는 없습니다.
`True -> Int`라는 타입 선언의 함수를 작성할 수 없는 것과 마찬가지입니다.
다음으로 생성자에 대해 패턴 매칭할 수 있다는 것을 알 수 있습니다.
앞서 `[]`, `False`, `5` 같은 값에 패턴 매칭할 때 이미 생성자에 대해 매칭했습니다(사실 늘 해왔습니다). 단 그 값들에는 필드가 없었습니다.
생성자를 쓰고 필드를 이름에 바인딩하면 됩니다.
반지름에 관심이 있으므로 원의 위치를 알려 주는 처음 두 필드는 신경 쓰지 않습니다.

```{.haskell:hs}
ghci> surface $ Circle 10 20 10
314.15927
ghci> surface $ Rectangle 0 0 100 100
10000.0
```

좋아요, 작동합니다!
그러나 프롬프트에서 `Circle 10 20 5`을 직접 출력하면 오류를 얻습니다.
하스켈이 우리 자료형을 문자열로 표시하는 방법을 (아직) 모르기 때문입니다.
프롬프트에서 값을 출력할 때 먼저 `show` 함수를 실행하여 값의 문자열 표현을 얻고 터미널에 출력한다는 사실을 기억하세요.
우리 `Shape` 타입이 `Show` 타입 클래스에 속하게 하려면 다음처럼 수정합니다.

```{.haskell:hs}
data Shape = Circle Float Float Float | Rectangle Float Float Float Float deriving (Show)
```

지금은 자동 유도에 대해 너무 신경 쓰지 않겠습니다.
`data` 선언 끝에 `deriving (Show)`을 추가하면 하스켈이 마법처럼 해당 타입을 `Show` 타입 클래스에 속하게 한다고만 알아둡시다.
이제 다음처럼 할 수 있습니다.

```{.haskell:hs}
ghci> Circle 10 20 5
Circle 10.0 20.0 5.0
ghci> Rectangle 50 230 60 90
Rectangle 50.0 230.0 60.0 90.0
```

값 생성자는 함수이므로 매핑하거나 부분 적용하는 등 모든 것을 할 수 있습니다.
반지름이 다른 동심원들의 리스트를 원하면 다음처럼 할 수 있습니다.

```{.haskell:hs}
ghci> map (Circle 10 20) [4,5,6,6]
[Circle 10.0 20.0 4.0,Circle 10.0 20.0 5.0,Circle 10.0 20.0 6.0,Circle 10.0 20.0 6.0]
```

우리 자료형도 좋지만 더 좋아질 수 있습니다.
2차원 공간의 점을 정의하는 중간 자료형을 만들겠습니다.
그 자료형을 사용하여 도형을 더 이해하기 쉽게 만들 수 있습니다.

```{.haskell:hs}
data Point = Point Float Float deriving (Show)
data Shape = Circle Point Float | Rectangle Point Point deriving (Show)
```

점을 정의할 때 자료형과 값 생성자에 같은 이름을 썼다는 점에 주목하세요.
특별한 의미는 없지만 값 생성자가 하나라면 타입 이름과 같은 이름을 쓰는 것은 흔한 일입니다.
이제 `Circle`에는 두 필드가 있는데 하나는 `Point` 타입이고 다른 하나는 `Float` 타입입니다.
어떤 것이 무엇인지 이해하기 쉬워집니다.
직사각형도 마찬가지입니다.
변경 사항을 반영하도록 `surface` 함수를 조정해야 합니다.

```{.haskell:hs}
surface :: Shape -> Float
surface (Circle _ r) = pi * r ^ 2
surface (Rectangle (Point x1 y1) (Point x2 y2)) = (abs $ x2 - x1) * (abs $ y2 - y1)
```

바꿔야 했던 것은 패턴뿐입니다.
원 패턴에서 점 전체를 무시했습니다.
직사각형 패턴에서는 점의 필드를 얻기 위해 중첩된 패턴 매칭을 사용했습니다.
어떤 이유로든 점 자체를 참조하고 싶다면 as 패턴을 사용할 수 있었습니다.

```{.haskell:hs}
ghci> surface (Rectangle (Point 0 0) (Point 100 100))
10000.0
ghci> surface (Circle (Point 0 0) 24)
1809.5574
```

도형을 조금 이동시키는 함수는 어떨까요?
도형과 x축 이동량, y축 이동량을 받아 크기는 같지만 다른 위치에 있는 새 도형을 반환합니다.

```{.haskell:hs}
nudge :: Shape -> Float -> Float -> Shape
nudge (Circle (Point x y) r) a b = Circle (Point (x+a) (y+b)) r
nudge (Rectangle (Point x1 y1) (Point x2 y2)) a b = Rectangle (Point (x1+a) (y1+b)) (Point (x2+a) (y2+b))
```

아주 직관적입니다.
도형의 위치를 나타내는 점들에 이동량을 더합니다.

```{.haskell:hs}
ghci> nudge (Circle (Point 34 34) 10) 5 10
Circle (Point 39.0 44.0) 10.0
```

점을 직접 다루고 싶지 않다면 원점에 일정 크기의 도형을 생성한 다음 이동시키는 보조 함수를 만들 수 있습니다.

```{.haskell:hs}
baseCircle :: Float -> Shape
baseCircle r = Circle (Point 0 0) r

baseRect :: Float -> Float -> Shape
baseRect width height = Rectangle (Point 0 0) (Point width height)
```

```{.haskell:hs}
ghci> nudge (baseRect 40 100) 60 23
Rectangle (Point 60.0 23.0) (Point 100.0 123.0)
```

물론 모듈에서 자료형을 내보낼 수도 있습니다.
내보낼 함수들과 함께 타입을 작성하고 괄호를 추가한 다음 내보낼 값 생성자들을 쉼표로 구분해 지정하세요.
특정 타입의 모든 값 생성자를 내보내려면 `..`라고 쓰면 됩니다.

여기서 정의한 함수와 타입을 모듈에서 내보내려면 다음과 같이 시작할 수 있습니다.

```{.haskell:hs}
module Shapes
( Point(..)
, Shape(..)
, surface
, nudge
, baseCircle
, baseRect
) where
```

`Shape(..)`을 작성해 `Shape`의 모든 값 생성자를 내보냈으므로 모듈을 임포트한 사람은 `Rectangle`과 `Circle` 값 생성자를 사용해 도형을 만들 수 있습니다.
`Shape (Rectangle, Circle)`라고 작성하는 것과 같습니다.

내보내기 문에 `Shape`만 작성하여 `Shape`의 값 생성자를 하나도 내보내지 않을 수도 있습니다.
그러면 모듈을 임포트하는 사람은 보조 함수 `baseCircle`와 `baseRect`로만 도형을 만들 수 있습니다.
`Data.Map`이 이런 접근 방식을 사용합니다.
값 생성자를 내보내지 않으므로 `Map.Map [(1,2),(3,4)]`으로 맵을 만들 수 없습니다.
그러나 `Map.fromList` 같은 보조 함수를 사용해 맵을 만들 수 있습니다.
값 생성자는 필드를 매개변수로 받아 어떤 타입(예컨대 `Shape`)의 값을 반환하는 함수라는 사실을 기억하세요.
따라서 내보내지 않기로 정하면 모듈을 임포트하는 사람이 해당 함수를 쓰지 못하게 할 뿐입니다. 그 타입을 반환하는 다른 함수가 내보내진다면 이를 사용하여 사용자 정의 자료형의 값을 만들 수 있습니다.

자료형의 값 생성자를 내보내지 않음으로써 구현을 숨기는 방식으로 자료형을 더 추상적으로 만들 수 있습니다.
또한 모듈을 사용하는 사람은 값 생성자에 대해 패턴 매칭할 수 없습니다.

## 레코드 문법 {#record-syntax}

![record](assets/images/making-our-own-types-and-typeclasses/record.png){.right width=208 height=97}

좋습니다. 사람을 묘사하는 자료형을 만들라는 과제를 받았습니다.
저장할 정보는 이름, 성, 나이, 키, 전화번호, 좋아하는 아이스크림 맛입니다.
여러분은 모르겠지만 저는 사람에 대해 알고 싶은 것이 이게 전부입니다.
시도해 봅시다!

```{.haskell:hs}
data Person = Person String String Int Float String String deriving (Show)
```

좋습니다.
첫 번째 필드는 이름, 두 번째는 성, 세 번째는 나이 등입니다.
사람을 한 명 만들어 봅시다.

```{.haskell:hs}
ghci> let guy = Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
ghci> guy
Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
```

조금 읽기 어렵지만 꽤 멋집니다.
사람의 개별 정보를 가져오는 함수를 만들려면 어떻게 할까요?
사람의 이름을 가져오는 함수, 성을 가져오는 함수 등입니다.
대략 다음과 같이 정의해야 합니다.

```{.haskell:hs}
firstName :: Person -> String
firstName (Person firstname _ _ _ _ _) = firstname

lastName :: Person -> String
lastName (Person _ lastname _ _ _ _) = lastname

age :: Person -> Int
age (Person _ _ age _ _ _) = age

height :: Person -> Float
height (Person _ _ _ height _ _) = height

phoneNumber :: Person -> String
phoneNumber (Person _ _ _ _ number _) = number

flavor :: Person -> String
flavor (Person _ _ _ _ _ flavor) = flavor
```

휴!
이걸 쓰는 일은 전혀 즐겁지 않았습니다!
작성하기 매우 번거롭고 지루하지만 이 방법은 작동합니다.

```{.haskell:hs}
ghci> let guy = Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
ghci> firstName guy
"Buddy"
ghci> height guy
184.2
ghci> flavor guy
"Chocolate"
```

더 좋은 방법이 있을 거라고요!
안타깝지만 없습니다.

농담입니다. 있습니다.
하하하!
하스켈을 만든 사람들은 매우 똑똑했고 이런 상황을 예상했습니다.
자료형을 작성하는 대체 방법을 포함시켰습니다.
레코드 문법을 사용해 위 기능을 구현하는 방법은 다음과 같습니다.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     , height :: Float
                     , phoneNumber :: String
                     , flavor :: String
                     } deriving (Show)
```

필드의 타입들을 공백으로 구분해 차례대로 적는 대신 중괄호를 사용합니다.
먼저 `firstName` 같은 필드 이름을 쓰고 이중 콜론 `::`(Paamayim Nekudotayim이라고도 하죠, 하하)를 쓴 후 타입을 지정합니다.
결과 자료형은 완전히 같습니다.
가장 큰 장점은 자료형의 필드를 조회하는 함수를 만들어 준다는 것입니다.
레코드 문법을 사용해 이 자료형을 만들면 하스켈이 `firstName`, `lastName`, `age`, `height`, `phoneNumber`, `flavor` 함수들을 자동으로 만듭니다.

```{.haskell:hs}
ghci> :t flavor
flavor :: Person -> String
ghci> :t firstName
firstName :: Person -> String
```

레코드 문법의 또 다른 이점이 있습니다.
타입에 `Show`를 유도할 때 레코드 문법으로 타입을 정의하고 값을 만들면 다르게 표시됩니다.
자동차를 표현하는 타입이 있다고 합시다.
제조사, 모델명, 생산 연도를 기록하고 싶습니다.
보세요.

```{.haskell:hs}
data Car = Car String String Int deriving (Show)
```

```{.haskell:hs}
ghci> Car "Ford" "Mustang" 1967
Car "Ford" "Mustang" 1967
```

레코드 문법을 사용해 정의했다면 다음과 같이 새 자동차를 만들 수 있습니다.

```{.haskell:hs}
data Car = Car {company :: String, model :: String, year :: Int} deriving (Show)
```

```{.haskell:hs}
ghci> Car {company="Ford", model="Mustang", year=1967}
Car {company = "Ford", model = "Mustang", year = 1967}
```

새 자동차를 만들 때 모든 필드를 나열하기만 하면 반드시 올바른 순서로 놓을 필요는 없습니다.
그러나 레코드 문법을 쓰지 않는다면 순서대로 지정해야 합니다.

생성자에 필드가 여러 개 있고 어느 필드가 무엇인지 명확하지 않을 때 레코드 문법을 사용하세요.
`data Vector = Vector Int Int Int`으로 3차원 벡터 자료형을 만든다면 필드들이 벡터의 성분이라는 점이 명확합니다.
그러나 `Person` 및 `Car` 타입에서는 그렇지 않았고 레코드 문법의 이점을 크게 얻었습니다.

## 타입 매개변수 {#type-parameters}

값 생성자는 매개변수로 값들을 받아 새 값을 만들 수 있습니다.
예를 들어 `Car` 생성자는 값 세 개를 받아 자동차 값을 만듭니다.
비슷하게 **타입 생성자**는 타입을 매개변수로 받아 새 타입을 만들 수 있습니다.
처음에는 너무 메타적인 이야기처럼 들릴 수 있지만 그렇게 복잡하지 않습니다.
C++의 템플릿에 익숙하다면 비슷한 점을 찾을 수 있습니다.
타입 매개변수가 실제로 어떻게 동작하는지 명확하게 이해하기 위해 이미 만난 타입의 구현을 살펴봅시다.

```{.haskell:hs}
data Maybe a = Nothing | Just a
```

![yeti](assets/images/making-our-own-types-and-typeclasses/yeti.png){.left width=209 height=260}

여기서 `a`는 타입 매개변수입니다.
그리고 타입 매개변수가 있으므로 `Maybe`를 타입 생성자라고 부릅니다.
이 자료형이 `Nothing`이 아닐 때 무엇을 담기를 원하는지에 따라 타입 생성자는 `Maybe Int`, `Maybe Car`, `Maybe String` 등의 타입을 만들어 낼 수 있습니다.
단순히 `Maybe` 타입인 값은 있을 수 없습니다. 그것은 타입 그 자체가 아니라 타입 생성자이기 때문입니다.
값이 속할 수 있는 실제 타입이 되려면 모든 타입 매개변수가 채워져 있어야 합니다.

그래서 `Char`를 타입 매개변수로 `Maybe`에 전달하면 `Maybe Char` 타입을 얻습니다.
예를 들어 `Just 'a'` 값의 타입은 `Maybe Char`입니다.

모르고 있었을 수도 있지만 `Maybe`를 사용하기 전부터 타입 매개변수를 가진 타입을 사용했습니다.
그 타입은 리스트 타입입니다.
문법적인 편의가 적용되어 있지만 리스트 타입은 매개변수를 받아 구체적인 타입을 생성합니다.
값은 `[Int]` 타입, `[Char]` 타입, `[[String]]` 타입일 수 있지만 단순히 `[]`라는 타입을 가질 수는 없습니다.

`Maybe` 타입을 사용해 봅시다.

```{.haskell:hs}
ghci> Just "Haha"
Just "Haha"
ghci> Just 84
Just 84
ghci> :t Just "Haha"
Just "Haha" :: Maybe [Char]
ghci> :t Just 84
Just 84 :: (Num t) => Maybe t
ghci> :t Nothing
Nothing :: Maybe a
ghci> Just 10 :: Maybe Double
Just 10.0
```

타입 매개변수는 자료형 내부에 담을 타입에 따라 다른 타입들을 만들 수 있으므로 유용합니다.
`:t Just "Haha"`을 실행하면 타입 추론 엔진은 `Just a`의 `a`가 문자열이면 `Maybe a`의 `a` 역시 문자열이어야 하므로 `Maybe [Char]` 타입이라고 추론합니다.

`Nothing`의 타입이 `Maybe a`라는 점에 주목하세요.
그 타입은 다형적입니다.
어떤 함수가 매개변수로 `Maybe Int`를 요구한다면 `Nothing`을 전달할 수 있습니다. 어차피 `Nothing`은 값을 포함하지 않으므로 상관없습니다.
`Maybe a` 타입은 필요하면 `Maybe Int`처럼 동작할 수 있습니다. `5`가 `Int` 또는 `Double`처럼 동작할 수 있는 것과 같습니다.
마찬가지로 빈 리스트의 타입은 `[a]`입니다.
빈 리스트는 무엇의 리스트로도 동작할 수 있습니다.
따라서 `[1,2,3] ++ []`와 `["ha","ha","ha"] ++ []`을 할 수 있습니다.

타입 매개변수를 사용하는 것은 매우 유용하지만 의미가 있을 때만 그렇습니다.
보통 `Maybe a` 타입처럼 내부에 담는 값의 타입에 관계없이 자료형이 잘 동작할 때 사용합니다.
타입이 일종의 상자 역할을 한다면 사용하는 것이 좋습니다.
`Car` 자료형을 다음 형태에서

```{.haskell:hs}
data Car = Car { company :: String
               , model :: String
               , year :: Int
               } deriving (Show)
```

다음과 같이 바꿀 수 있습니다.

```{.haskell:hs}
data Car a b c = Car { company :: a
                     , model :: b
                     , year :: c
                     } deriving (Show)
```

하지만 실제로 이점을 얻을까요?
아마 아닐 것입니다. 결국 `Car String String Int` 타입에서만 동작하는 함수를 정의하게 되기 때문입니다.
예를 들어 `Car`의 첫 번째 정의를 사용하면 자동차의 속성을 보기 좋은 짧은 텍스트로 표시하는 함수를 만들 수 있습니다.

```{.haskell:hs}
tellCar :: Car -> String
tellCar (Car {company = c, model = m, year = y}) = "This " ++ c ++ " " ++ m ++ " was made in " ++ show y
```

```{.haskell:hs}
ghci> let stang = Car {company="Ford", model="Mustang", year=1967}
ghci> tellCar stang
"This Ford Mustang was made in 1967"
```

귀여운 작은 함수입니다!
타입 선언도 귀엽고 잘 동작합니다.
그런데 `Car`가 `Car a b c`였다면 어떨까요?

```{.haskell:hs}
tellCar :: (Show a) => Car String String a -> String
tellCar (Car {company = c, model = m, year = y}) = "This " ++ c ++ " " ++ m ++ " was made in " ++ show y
```

이 함수가 `(Show a) => Car String String a`라는 `Car` 타입을 받도록 강제해야 할 것입니다.
타입 시그니처가 더 복잡해졌고 실제 이점은 `c`의 타입으로 `Show` 타입 클래스의 인스턴스인 모든 타입을 사용할 수 있다는 것뿐입니다.

```{.haskell:hs}
ghci> tellCar (Car "Ford" "Mustang" 1967)
"This Ford Mustang was made in 1967"
ghci> tellCar (Car "Ford" "Mustang" "nineteen sixty seven")
"This Ford Mustang was made in \"nineteen sixty seven\""
ghci> :t Car "Ford" "Mustang" 1967
Car "Ford" "Mustang" 1967 :: (Num t) => Car [Char] [Char] t
ghci> :t Car "Ford" "Mustang" "nineteen sixty seven"
Car "Ford" "Mustang" "nineteen sixty seven" :: Car [Char] [Char] [Char]
```

![meekrat](assets/images/making-our-own-types-and-typeclasses/meekrat.png){.right width=150 height=267}

하지만 실제로는 대부분 `Car String String Int`를 사용하게 될 것이므로 `Car` 타입을 매개변수화할 가치가 크지 않아 보입니다.
보통 자료형의 여러 값 생성자 안에 담긴 타입이 해당 자료형의 동작에 크게 중요하지 않을 때 타입 매개변수를 사용합니다.
무언가의 리스트는 그저 무언가의 리스트이며 원소의 타입이 무엇이든 여전히 동작합니다.
숫자 리스트의 합을 구하려 한다면 나중에 합을 구하는 함수에서 특별히 숫자 리스트를 원한다고 지정할 수 있습니다.
`Maybe`도 마찬가지입니다.
`Maybe`는 아무것도 없거나 무언가 하나 있다는 선택지를 나타냅니다.
그 무언가의 타입은 중요하지 않습니다.

이미 만난 매개변수화된 타입의 또 다른 예는 `Data.Map`의 `Map k v`입니다.
`k`는 맵에 있는 키의 타입이고 `v`는 값의 타입입니다.
타입 매개변수가 매우 유용한 좋은 예입니다.
맵을 매개변수화하면 키의 타입이 `Ord` 타입 클래스에 속하는 한 어떤 타입에서 다른 어떤 타입으로도 매핑할 수 있습니다.
매핑 타입을 직접 정의한다면 `data` 선언에 타입 클래스 제약을 추가할 수 있습니다.

```{.haskell:hs}
data (Ord k) => Map k v = ...
```

그러나 하스켈에는 **data 선언에 타입 클래스 제약을 절대로 추가하지 않는다**는 강력한 관례가 있습니다.
왜일까요?
얻는 이점은 크지 않은데 필요 없는 곳에서도 더 많은 클래스 제약을 작성하게 되기 때문입니다.
`Map k v`의 `data` 선언에 `Ord k` 제약을 넣든 안 넣든 키의 순서를 정할 수 있다고 가정하는 함수에는 제약을 넣어야 합니다.
하지만 data 선언에 제약을 넣지 않으면 키를 정렬할 수 있는지가 중요하지 않은 함수의 타입 선언에 `(Ord k) =>`를 넣지 않아도 됩니다.
그런 함수의 예는 매핑을 받아 연관 리스트로 변환하기만 하는 `toList`입니다.
타입 시그니처는 `toList :: Map k a -> [(k, a)]`입니다.
`Map k v`의 `data` 선언에 타입 제약이 있었다면 `toList`의 타입은 키의 순서 비교를 전혀 하지 않더라도 `toList :: (Ord k) => Map k a -> [(k, a)]`이어야 합니다.

So don't put type constraints into `data` declarations even if it seems to make sense, because you'll have to put them into the function type declarations either way.

Let's implement a 3D vector type and add some operations for it.
We'll be using a parameterized type because even though it will usually contain numeric types, it will still support several of them.

```{.haskell:hs}
data Vector a = Vector a a a deriving (Show)

vplus :: (Num t) => Vector t -> Vector t -> Vector t
(Vector i j k) `vplus` (Vector l m n) = Vector (i+l) (j+m) (k+n)

vectMult :: (Num t) => Vector t -> t -> Vector t
(Vector i j k) `vectMult` m = Vector (i*m) (j*m) (k*m)

scalarMult :: (Num t) => Vector t -> Vector t -> t
(Vector i j k) `scalarMult` (Vector l m n) = i*l + j*m + k*n
```

`vplus` is for adding two vectors together.
Two vectors are added just by adding their corresponding components.
`scalarMult` is for the scalar product of two vectors and `vectMult` is for multiplying a vector with a scalar.
These functions can operate on types of `Vector Int`, `Vector Integer`, `Vector Float`, whatever, as long as the `a` from `Vector a` is from the `Num` typeclass.
Also, if you examine the type declaration for these functions, you'll see that they can operate only on vectors of the same type and the numbers involved must also be of the type that is contained in the vectors.
Notice that we didn't put a `Num` class constraint in the `data` declaration, because we'd have to repeat it in the functions anyway.

Once again, it's very important to distinguish between the type constructor and the value constructor.
When declaring a data type, the part before the `=` is the type constructor and the constructors after it (possibly separated by `|`'s) are value constructors.
Giving a function a type of `Vector t t t -> Vector t t t -> t` would be wrong, because we have to put types in type declaration and the vector **type** constructor takes only one parameter, whereas the value constructor takes three.
Let's play around with our vectors.

```{.haskell:hs}
ghci> Vector 3 5 8 `vplus` Vector 9 2 8
Vector 12 7 16
ghci> Vector 3 5 8 `vplus` Vector 9 2 8 `vplus` Vector 0 2 3
Vector 12 9 19
ghci> Vector 3 9 7 `vectMult` 10
Vector 30 90 70
ghci> Vector 4 9 5 `scalarMult` Vector 9.0 2.0 4.0
74.0
ghci> Vector 2 9 3 `vectMult` (Vector 4 9 5 `scalarMult` Vector 9 2 4)
Vector 148 666 222
```

## Derived instances {#derived-instances}

![gob](assets/images/making-our-own-types-and-typeclasses/gob.png){.right width=112 height=350}

In the [Typeclasses 101](types-and-typeclasses.html#typeclasses-101) section, we explained the basics of typeclasses.
We explained that a typeclass is a sort of interface that defines some behavior.
A type can be made an **instance** of a typeclass if it supports that behavior.
Example: the `Int` type is an instance of the `Eq` typeclass because the `Eq` typeclass defines behavior for stuff that can be equated.
And because integers can be equated, `Int` is a part of the `Eq` typeclass.
The real usefulness comes with the functions that act as the interface for `Eq`, namely `==` and `/=`.
If a type is a part of the `Eq` typeclass, we can use the `==` functions with values of that type.
That's why expressions like `4 == 4` and `"foo" /= "bar"` typecheck.

We also mentioned that they're often confused with classes in languages like Java, Python, C++ and the like, which then baffles a lot of people.
In those languages, classes are a blueprint from which we then create objects that contain state and can do some actions.
Typeclasses are more like interfaces.
We don't make data from typeclasses.
Instead, we first make our data type and then we think about what it can act like.
If it can act like something that can be equated, we make it an instance of the `Eq` typeclass.
If it can act like something that can be ordered, we make it an instance of the `Ord` typeclass.

In the next section, we'll take a look at how we can manually make our types instances of typeclasses by implementing the functions defined by the typeclasses.
But right now, let's see how Haskell can automatically make our type an instance of any of the following typeclasses: `Eq`, `Ord`, `Enum`, `Bounded`, `Show`, `Read`.
Haskell can derive the behavior of our types in these contexts if we use the `deriving` keyword when making our data type.

Consider this data type:

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     }
```

It describes a person.
Let's assume that no two people have the same combination of first name, last name and age.
Now, if we have records for two people, does it make sense to see if they represent the same person?
Sure it does.
We can try to equate them and see if they're equal or not.
That's why it would make sense for this type to be part of the `Eq` typeclass.
We'll derive the instance.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     } deriving (Eq)
```

When we derive the `Eq` instance for a type and then try to compare two values of that type with `==` or `/=`, Haskell will see if the value constructors match (there's only one value constructor here though) and then it will check if all the data contained inside matches by testing each pair of fields with `==`.
There's only one catch though, the types of all the fields also have to be part of the `Eq` typeclass.
But since both `String` and `Int` are, we're OK.
Let's test our `Eq` instance.

```{.haskell:hs}
ghci> let mikeD = Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> let adRock = Person {firstName = "Adam", lastName = "Horovitz", age = 41}
ghci> let mca = Person {firstName = "Adam", lastName = "Yauch", age = 44}
ghci> mca == adRock
False
ghci> mikeD == adRock
False
ghci> mikeD == mikeD
True
ghci> mikeD == Person {firstName = "Michael", lastName = "Diamond", age = 43}
True
```

Of course, since `Person` is now in `Eq`, we can use it as the `a` for all functions that have a class constraint of `Eq a` in their type signature, such as `elem`.

```{.haskell:hs}
ghci> let beastieBoys = [mca, adRock, mikeD]
ghci> mikeD `elem` beastieBoys
True
```

The `Show` and `Read` typeclasses are for things that can be converted to or from strings, respectively.
Like with `Eq`, if a type's constructors have fields, their type has to be a part of `Show` or `Read` if we want to make our type an instance of them.
Let's make our `Person` data type a part of `Show` and `Read` as well.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     } deriving (Eq, Show, Read)
```

Now we can print a person out to the terminal.

```{.haskell:hs}
ghci> let mikeD = Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> mikeD
Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> "mikeD is: " ++ show mikeD
"mikeD is: Person {firstName = \"Michael\", lastName = \"Diamond\", age = 43}"
```

Had we tried to print a person on the terminal before making the `Person` data type part of `Show`, Haskell would have complained at us, claiming it doesn't know how to represent a person as a string.
But now that we've derived a `Show` instance for it, it does know.

`Read` is pretty much the inverse typeclass of `Show`.
`Show` is for converting values of our a type to a string, `Read` is for converting strings to values of our type.
Remember though, when we use the `read` function, we have to use an explicit type annotation to tell Haskell which type we want to get as a result.
If we don't make the type we want as a result explicit, Haskell doesn't know which type we want.

```{.haskell:hs}
ghci> read "Person {firstName =\"Michael\", lastName =\"Diamond\", age = 43}" :: Person
Person {firstName = "Michael", lastName = "Diamond", age = 43}
```

If we use the result of our `read` later on in a way that Haskell can infer that it should read it as a person, we don't have to use type annotation.

```{.haskell:hs}
ghci> read "Person {firstName =\"Michael\", lastName =\"Diamond\", age = 43}" == mikeD
True
```

We can also read parameterized types, but we have to fill in the type parameters.
So we can't do `read "Just 't'" :: Maybe a`, but we can do `read "Just 't'" :: Maybe Char`.

We can derive instances for the `Ord` type class, which is for types that have values that can be ordered.
If we compare two values of the same type that were made using different constructors, the value which was made with a constructor that's defined first is considered smaller.
For instance, consider the `Bool` type, which can have a value of either `False` or `True`.
For the purpose of seeing how it behaves when compared, we can think of it as being implemented like this:

```{.haskell:hs}
data Bool = False | True deriving (Ord)
```

Because the `False` value constructor is specified first and the `True` value constructor is specified after it, we can consider `True` as greater than `False`.

```{.haskell:hs}
ghci> True `compare` False
GT
ghci> True > False
True
ghci> True < False
False
```

In the `Maybe a` data type, the `Nothing` value constructor is specified before the `Just` value constructor, so a value of `Nothing` is always smaller than a value of `Just something`, even if that something is minus one billion trillion.
But if we compare two `Just` values, then it goes to compare what's inside them.

```{.haskell:hs}
ghci> Nothing < Just 100
True
ghci> Nothing > Just (-49999)
False
ghci> Just 3 `compare` Just 2
GT
ghci> Just 100 > Just 50
True
```

But we can't do something like `Just (*3) > Just (*2)`, because `(*3)` and `(*2)` are functions, which aren't instances of `Ord`.

We can easily use algebraic data types to make enumerations and the `Enum` and `Bounded` typeclasses help us with that.
Consider the following data type:

```{.haskell:hs}
data Day = Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday
```

Because all the value constructors are nullary (take no parameters, i.e. fields), we can make it part of the `Enum` typeclass.
The `Enum` typeclass is for things that have predecessors and successors.
We can also make it part of the `Bounded` typeclass, which is for things that have the lowest possible value and highest possible value.
And while we're at it, let's also make it an instance of all the other derivable typeclasses and see what we can do with it.

```{.haskell:hs}
data Day = Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday
           deriving (Eq, Ord, Show, Read, Bounded, Enum)
```

Because it's part of the `Show` and `Read` typeclasses, we can convert values of this type to and from strings.

```{.haskell:hs}
ghci> Wednesday
Wednesday
ghci> show Wednesday
"Wednesday"
ghci> read "Saturday" :: Day
Saturday
```

Because it's part of the `Eq` and `Ord` typeclasses, we can compare or equate days.

```{.haskell:hs}
ghci> Saturday == Sunday
False
ghci> Saturday == Saturday
True
ghci> Saturday > Friday
True
ghci> Monday `compare` Wednesday
LT
```

It's also part of `Bounded`, so we can get the lowest and highest day.

```{.haskell:hs}
ghci> minBound :: Day
Monday
ghci> maxBound :: Day
Sunday
```

It's also an instance of `Enum`.
We can get predecessors and successors of days and we can make list ranges from them!

```{.haskell:hs}
ghci> succ Monday
Tuesday
ghci> pred Saturday
Friday
ghci> [Thursday .. Sunday]
[Thursday,Friday,Saturday,Sunday]
ghci> [minBound .. maxBound] :: [Day]
[Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday]
```

That's pretty awesome.

## Type synonyms {#type-synonyms}

Previously, we mentioned that when writing types, the `[Char]` and `String` types are equivalent and interchangeable.
That's implemented with **type synonyms**.
Type synonyms don't really do anything per se, they're just about giving some types different names so that they make more sense to someone reading our code and documentation.
Here's how the standard library defines `String` as a synonym for `[Char]`.

```{.haskell:hs}
type String = [Char]
```

![chicken](assets/images/making-our-own-types-and-typeclasses/chicken.png){.left width=169 height=225}

We've introduced the `type` keyword.
The keyword might be misleading to some, because we're not actually making anything new (we did that with the `data` keyword), but we're just making a synonym for an already existing type.

If we make a function that converts a string to uppercase and call it `toUpperString` or something, we can give it a type declaration of `toUpperString :: [Char] -> [Char]` or `toUpperString :: String -> String`.
Both of these are essentially the same, only the latter is nicer to read.

When we were dealing with the `Data.Map` module, we first represented a phonebook with an association list before converting it into a map.
As we've already found out, an association list is a list of key-value pairs.
Let's look at a phonebook that we had.

```{.haskell:hs}
phoneBook :: [(String,String)]
phoneBook =
    [("amelia","555-2938")
    ,("freya","452-2928")
    ,("isabella","493-2928")
    ,("neil","205-2928")
    ,("roald","939-8282")
    ,("tenzing","853-2492")
    ]
```

We see that the type of `phoneBook` is `[(String,String)]`.
That tells us that it's an association list that maps from strings to strings, but not much else.
Let's make a type synonym to convey some more information in the type declaration.

```{.haskell:hs}
type PhoneBook = [(String,String)]
```

Now the type declaration for our phonebook can be `phoneBook :: PhoneBook`.
Let's make a type synonym for `String` as well.

```{.haskell:hs}
type PhoneNumber = String
type Name = String
type PhoneBook = [(Name,PhoneNumber)]
```

Giving the `String` type synonyms is something that Haskell programmers do when they want to convey more information about what strings in their functions should be used as and what they represent.

So now, when we implement a function that takes a name and a number and sees if that name and number combination is in our phonebook, we can give it a very pretty and descriptive type declaration.

```{.haskell:hs}
inPhoneBook :: Name -> PhoneNumber -> PhoneBook -> Bool
inPhoneBook name pnumber pbook = (name,pnumber) `elem` pbook
```

If we decided not to use type synonyms, our function would have a type of `String -> String -> [(String,String)] -> Bool`.
In this case, the type declaration that took advantage of type synonyms is easier to understand.
However, you shouldn't go overboard with them.
We introduce type synonyms either to describe what some existing type represents in our functions (and thus our type declarations become better documentation) or when something has a long-ish type that's repeated a lot (like `[(String,String)]`) but represents something more specific in the context of our functions.

Type synonyms can also be parameterized.
If we want a type that represents an association list type but still want it to be general so it can use any type as the keys and values, we can do this:

```{.haskell:hs}
type AssocList k v = [(k,v)]
```

Now, a function that gets the value by a key in an association list can have a type of `(Eq k) => k -> AssocList k v -> Maybe v`.
`AssocList` is a type constructor that takes two types and produces a concrete type, like `AssocList Int String`, for instance.

::: {.hintbox}
**Fonzie says:** Aaay!
When I talk about *concrete types* I mean like fully applied types like `Map Int String` or if we're dealin' with one of them polymorphic functions, `[a]` or `(Ord a) => Maybe a` and stuff.
And like, sometimes me and my buddies say that `Maybe` is a type, but we don't mean that, cause every idiot knows `Maybe` is a type constructor.
When I apply an extra type to `Maybe`, like `Maybe String`, then I have a concrete type.
You know, values can only have types that are concrete types!
So in conclusion, live fast, love hard and don't let anybody else use your comb!
:::

Just like we can partially apply functions to get new functions, we can partially apply type parameters and get new type constructors from them.
Just like we call a function with too few parameters to get back a new function, we can specify a type constructor with too few type parameters and get back a partially applied type constructor.
If we wanted a type that represents a map (from `Data.Map`) from integers to something, we could either do this:

```{.haskell:hs}
type IntMap v = Map Int v
```

Or we could do it like this:

```{.haskell:hs}
type IntMap = Map Int
```

Either way, the `IntMap` type constructor takes one parameter and that is the type of what the integers will point to.

::: {.hintbox}
**Oh yeah**.
If you're going to try and implement this, you'll probably need to do a qualified import of `Data.Map`.
When you do a qualified import, type constructors also have to be preceded with a module name.
So you'd write `type IntMap = Map.Map Int`.
:::

Make sure that you really understand the distinction between type constructors and value constructors.
Just because we made a type synonym called `IntMap` or `AssocList` doesn't mean that we can do stuff like `AssocList [(1,2),(4,5),(7,9)]`.
All it means is that we can refer to its type by using different names.
We can do `[(1,2),(3,5),(8,9)] :: AssocList Int Int`, which will make the numbers inside assume a type of `Int`, but we can still use that list as we would any normal list that has pairs of integers inside.
Type synonyms (and types generally) can only be used in the type portion of Haskell.
We're in Haskell's type portion whenever we're defining new types (so in `data` and `type` declarations) or when we're located after a `::`.
The `::` is in type declarations or in type annotations.

Another cool data type that takes two types as its parameters is the `Either a b` type.
This is roughly how it's defined:

```{.haskell:hs}
data Either a b = Left a | Right b deriving (Eq, Ord, Read, Show)
```

It has two value constructors.
If the `Left` is used, then its contents are of type `a` and if `Right` is used, then its contents are of type `b`.
So we can use this type to encapsulate a value of one type or another.
Then, when we get a value of type `Either a b`, we usually pattern match on both `Left` and `Right`, and we do different stuff based on which one of them it was.

```{.haskell:hs}
ghci> Right 20
Right 20
ghci> Left "w00t"
Left "w00t"
ghci> :t Right 'a'
Right 'a' :: Either a Char
ghci> :t Left True
Left True :: Either Bool b
```

So far, we've seen that `Maybe a` was mostly used to represent the results of computations that could have either failed or not.
But sometimes, `Maybe a` isn't good enough because `Nothing` doesn't really convey much information other than that something has failed.
That's cool for functions that can fail in only one way or if we're just not interested in how and why they failed.
A `Data.Map` lookup fails only if the key we were looking for wasn't in the map, so we know exactly what happened.
However, when we're interested in how some function failed or why, we usually use the result type of `Either a b`, where `a` is some sort of type that can tell us something about the possible failure and `b` is the type of a successful computation.
Hence, errors use the `Left` value constructor while results use `Right`.

An example: a high-school has lockers so that students have some place to put their Guns'n'Roses posters.
Each locker has a code combination.
When a student wants a new locker, they tell the locker supervisor which locker number they want and he gives them the code.
However, if someone is already using that locker, he can't tell them the code for the locker and they have to pick a different one.
We'll use a map from `Data.Map` to represent the lockers.
It'll map from locker numbers to a pair of whether the locker is in use or not and the locker code.

```{.haskell:hs}
import qualified Data.Map as Map

data LockerState = Taken | Free deriving (Show, Eq)

type Code = String

type LockerMap = Map.Map Int (LockerState, Code)
```

Simple stuff.
We introduce a new data type to represent whether a locker is taken or free and we make a type synonym for the locker code.
We also make a type synonym for the type that maps from integers to pairs of locker state and code.
And now, we're going to make a function that searches for the code in a locker map.
We're going to use an `Either String Code` type to represent our result, because our lookup can fail in two ways --- the locker can be taken, in which case we can't tell the code or the locker number might not exist at all.
If the lookup fails, we're just going to use a `String` to tell what's happened.

```{.haskell:hs}
lockerLookup :: Int -> LockerMap -> Either String Code
lockerLookup lockerNumber map =
    case Map.lookup lockerNumber map of
        Nothing -> Left $ "Locker number " ++ show lockerNumber ++ " doesn't exist!"
        Just (state, code) -> if state /= Taken
                                then Right code
                                else Left $ "Locker " ++ show lockerNumber ++ " is already taken!"
```

We do a normal lookup in the map.
If we get a `Nothing`, we return a value of type `Left String`, saying that the locker doesn't exist at all.
If we do find it, then we do an additional check to see if the locker is taken.
If it is, return a `Left` saying that it's already taken.
If it isn't, then return a value of type `Right Code`, in which we give the student the correct code for the locker.
It's actually a `Right String`, but we introduced that type synonym to introduce some additional documentation into the type declaration.
Here's an example map:

```{.haskell:hs}
lockers :: LockerMap
lockers = Map.fromList
    [(100,(Taken,"ZD39I"))
    ,(101,(Free,"JAH3I"))
    ,(103,(Free,"IQSA9"))
    ,(105,(Free,"QOTSA"))
    ,(109,(Taken,"893JJ"))
    ,(110,(Taken,"99292"))
    ]
```

Now let's try looking up some locker codes.

```{.haskell:hs}
ghci> lockerLookup 101 lockers
Right "JAH3I"
ghci> lockerLookup 100 lockers
Left "Locker 100 is already taken!"
ghci> lockerLookup 102 lockers
Left "Locker number 102 doesn't exist!"
ghci> lockerLookup 110 lockers
Left "Locker 110 is already taken!"
ghci> lockerLookup 105 lockers
Right "QOTSA"
```

We could have used a `Maybe a` to represent the result but then we wouldn't know why we couldn't get the code.
But now, we have information about the failure in our result type.

## Recursive data structures {#recursive-data-structures}

![the fonz](assets/images/making-our-own-types-and-typeclasses/thefonz.png){.right width=168 height=301}

As we've seen, a constructor in an algebraic data type can have several (or none at all) fields and each field must be of some concrete type.
With that in mind, we can make types whose constructors have fields that are of the same type!
Using that, we can create recursive data types, where one value of some type contains values of that type, which in turn contain more values of the same type and so on.

Think about this list: `[5]`.
That's just syntactic sugar for `5:[]`.
On the left side of the `:`, there's a value and on the right side, there's a list.
And in this case, it's an empty list.
Now how about the list `[4,5]`?
Well, that desugars to `4:(5:[])`.
Looking at the first `:`, we see that it also has an element on its left side and a list (`5:[]`) on its right side.
Same goes for a list like `3:(4:(5:6:[]))`, which could be written either like that or like `3:4:5:6:[]` (because `:` is right-associative) or `[3,4,5,6]`.

We could say that a list can be an empty list or it can be an element joined together with a `:` with another list (that can be either the empty list or not).

Let's use algebraic data types to implement our own list then!

```{.haskell:hs}
data List a = Empty | Cons a (List a) deriving (Show, Read, Eq, Ord)
```

This reads just like our definition of lists from one of the previous paragraphs.
It's either an empty list or a combination of a head with some value and a list.
If you're confused about this, you might find it easier to understand in record syntax.

```{.haskell:hs}
data List a = Empty | Cons { listHead :: a, listTail :: List a} deriving (Show, Read, Eq, Ord)
```

You might also be confused about the `Cons` constructor here.
*cons* is another word for `:`.
You see, in lists, `:` is actually a constructor that takes a value and another list and returns a list.
We can already use our new list type!
In other words, it has two fields.
One field is of the type of `a` and the other is of the type `[a]`.

```{.haskell:hs}
ghci> Empty
Empty
ghci> 5 `Cons` Empty
Cons 5 Empty
ghci> 4 `Cons` (5 `Cons` Empty)
Cons 4 (Cons 5 Empty)
ghci> 3 `Cons` (4 `Cons` (5 `Cons` Empty))
Cons 3 (Cons 4 (Cons 5 Empty))
```

We called our `Cons` constructor in an infix manner so you can see how it's just like `:`.
`Empty` is like `[]` and ``4 `Cons` (5 `Cons` Empty)`` is like `4:(5:[])`.

We can define functions to be automatically infix by having them consist only of special characters.
We can also do the same with constructors, since they're just functions that return a data type.
So check this out.

```{.haskell:hs}
infixr 5 :-:
data List a = Empty | a :-: (List a) deriving (Show, Read, Eq, Ord)
```

First off, we notice a new syntactic construct, the fixity declarations.
When we define functions as operators, we can use that to give them a fixity (but we don't have to).
A fixity states how tightly the operator binds and whether it's left-associative or right-associative.
For instance, `*`'s fixity is `infixl 7` and `+`'s fixity is `infixl 6`.
That means that they're both left-associative (`4 * 3 * 2` is `(4 * 3) * 2`) but `*` binds tighter than `+`, because it has a greater fixity, so `5 * 4 + 3` is `(5 * 4) + 3`.

Otherwise, we just wrote `a :-: (List a)` instead of `Cons a (List a)`.
Now, we can write out lists in our list type like so:

```{.haskell:hs}
ghci> 3 :-: 4 :-: 5 :-: Empty
(:-:) 3 ((:-:) 4 ((:-:) 5 Empty))
ghci> let a = 3 :-: 4 :-: 5 :-: Empty
ghci> 100 :-: a
(:-:) 100 ((:-:) 3 ((:-:) 4 ((:-:) 5 Empty)))
```

When deriving `Show` for our type, Haskell will still display it as if the constructor was a prefix function, hence the parentheses around the operator (remember, `4 + 3` is `(+) 4 3`).

Let's make a function that adds two of our lists together.
This is how `++` is defined for normal lists:

```{.haskell:hs}
infixr 5  ++
(++) :: [a] -> [a] -> [a]
[]     ++ ys = ys
(x:xs) ++ ys = x : (xs ++ ys)
```

So we'll just steal that for our own list.
We'll name the function `.++`.

```{.haskell:hs}
infixr 5  .++
(.++) :: List a -> List a -> List a
Empty .++ ys = ys
(x :-: xs) .++ ys = x :-: (xs .++ ys)
```

And let's see if it works ...

```{.haskell:hs}
ghci> let a = 3 :-: 4 :-: 5 :-: Empty
ghci> let b = 6 :-: 7 :-: Empty
ghci> a .++ b
(:-:) 3 ((:-:) 4 ((:-:) 5 ((:-:) 6 ((:-:) 7 Empty))))
```

Nice.
If we wanted, we could implement all of the functions that operate on lists on our own list type.

Notice how we pattern matched on `(x :-: xs)`.
That works because pattern matching is actually about matching constructors.
We can match on `:-:` because it is a constructor for our own list type and we can also match on `:` because it is a constructor for the built-in list type.
Same goes for `[]`.
Because pattern matching works (only) on constructors, we can match for stuff like that, normal prefix constructors or stuff like `8` or `'a'`, which are basically constructors for the numeric and character types, respectively.

![binary search tree](assets/images/making-our-own-types-and-typeclasses/binarytree.png){.left width=323 height=225}

Now, we're going to implement a **binary search tree**.
If you're not familiar with binary search trees from languages like C, here's what they are: an element points to two elements, one on its left and one on its right.
The element to the left is smaller, the element to the right is bigger.
Each of those elements can also point to two elements (or one, or none).
In effect, each element has up to two subtrees.
And a cool thing about binary search trees is that we know that all the elements at the left subtree of, say, 5 are going to be smaller than 5.
Elements in its right subtree are going to be bigger.
So if we need to find if 8 is in our tree, we'd start at 5 and then because 8 is greater than 5, we'd go right.
We're now at 7 and because 8 is greater than 7, we go right again.
And we've found our element in three hops!
Now if this were a normal list (or a tree, but really unbalanced), it would take us seven hops instead of three to see if 8 is in there.

Sets and maps from `Data.Set` and `Data.Map` are implemented using trees, only instead of normal binary search trees, they use balanced binary search trees, which are always balanced.
But right now, we'll just be implementing normal binary search trees.

Here's what we're going to say: a tree is either an empty tree or it's an element that contains some value and two trees.
Sounds like a perfect fit for an algebraic data type!

```{.haskell:hs}
data Tree a = EmptyTree | Node a (Tree a) (Tree a) deriving (Show, Read, Eq)
```

Okay, good, this is good.
Instead of manually building a tree, we're going to make a function that takes a tree and an element and inserts an element.
We do this by comparing the value we want to insert to the root node and then if it's smaller, we go left, if it's larger, we go right.
We do the same for every subsequent node until we reach an empty tree.
Once we've reached an empty tree, we just insert a node with that value instead of the empty tree.

In languages like C, we'd do this by modifying the pointers and values inside the tree.
In Haskell, we can't really modify our tree, so we have to make a new subtree each time we decide to go left or right and in the end the insertion function returns a completely new tree, because Haskell doesn't really have a concept of pointer, just values.
Hence, the type for our insertion function is going to be something like `a -> Tree a -> Tree a`.
It takes an element and a tree and returns a new tree that has that element inside.
This might seem like it's inefficient but laziness takes care of that problem.

So, here are two functions.
One is a utility function for making a singleton tree (a tree with just one node) and a function to insert an element into a tree.

```{.haskell:hs}
singleton :: a -> Tree a
singleton x = Node x EmptyTree EmptyTree

treeInsert :: (Ord a) => a -> Tree a -> Tree a
treeInsert x EmptyTree = singleton x
treeInsert x (Node a left right)
    | x == a = Node x left right
    | x < a  = Node a (treeInsert x left) right
    | x > a  = Node a left (treeInsert x right)
```

The `singleton` function is just a shortcut for making a node that has something and then two empty subtrees.
In the insertion function, we first have the edge condition as a pattern.
If we've reached an empty subtree, that means we're where we want and instead of the empty tree, we put a singleton tree with our element.
If we're not inserting into an empty tree, then we have to check some things.
First off, if the element we're inserting is equal to the root element, just return a tree that's the same.
If it's smaller, return a tree that has the same root value, the same right subtree but instead of its left subtree, put a tree that has our value inserted into it.
Same (but the other way around) goes if our value is bigger than the root element.

Next up, we're going to make a function that checks if some element is in the tree.
First, let's define the edge condition.
If we're looking for an element in an empty tree, then it's certainly not there.
Okay.
Notice how this is the same as the edge condition when searching for elements in lists.
If we're looking for an element in an empty list, it's not there.
Anyway, if we're not looking for an element in an empty tree, then we check some things.
If the element in the root node is what we're looking for, great!
If it's not, what then?
Well, we can take advantage of knowing that all the left elements are smaller than the root node.
So if the element we're looking for is smaller than the root node, check to see if it's in the left subtree.
If it's bigger, check to see if it's in the right subtree.

```{.haskell:hs}
treeElem :: (Ord a) => a -> Tree a -> Bool
treeElem x EmptyTree = False
treeElem x (Node a left right)
    | x == a = True
    | x < a  = treeElem x left
    | x > a  = treeElem x right
```

All we had to do was write up the previous paragraph in code.
Let's have some fun with our trees!
Instead of manually building one (although we could), we'll use a fold to build up a tree from a list.
Remember, pretty much everything that traverses a list one by one and then returns some sort of value can be implemented with a fold!
We're going to start with the empty tree and then approach a list from the right and just insert element after element into our accumulator tree.

```{.haskell:hs}
ghci> let nums = [8,6,4,1,7,3,5]
ghci> let numsTree = foldr treeInsert EmptyTree nums
ghci> numsTree
Node 5 (Node 3 (Node 1 EmptyTree EmptyTree) (Node 4 EmptyTree EmptyTree)) (Node 7 (Node 6 EmptyTree EmptyTree) (Node 8 EmptyTree EmptyTree))
```

In that `foldr`, `treeInsert` was the folding function (it takes a tree and a list element and produces a new tree) and `EmptyTree` was the starting accumulator.
`nums`, of course, was the list we were folding over.

When we print our tree to the console, it's not very readable, but if we try, we can make out its structure.
We see that the root node is 5 and then it has two subtrees, one of which has the root node of 3 and the other a 7, etc.

```{.haskell:hs}
ghci> 8 `treeElem` numsTree
True
ghci> 100 `treeElem` numsTree
False
ghci> 1 `treeElem` numsTree
True
ghci> 10 `treeElem` numsTree
False
```

Checking for membership also works nicely.
Cool.

So as you can see, algebraic data structures are a really cool and powerful concept in Haskell.
We can use them to make anything from boolean values and weekday enumerations to binary search trees and more!

## Typeclasses 102 {#typeclasses-102}

![tweet](assets/images/making-our-own-types-and-typeclasses/trafficlight.png){.right width=175 height=480}

So far, we've learned about some of the standard Haskell typeclasses and we've seen which types are in them.
We've also learned how to automatically make our own types instances of the standard typeclasses by asking Haskell to derive the instances for us.
In this section, we're going to learn how to make our own typeclasses and how to make types instances of them by hand.

A quick recap on typeclasses: typeclasses are like interfaces.
A typeclass defines some behavior (like comparing for equality, comparing for ordering, enumeration) and then types that can behave in that way are made instances of that typeclass.
The behavior of typeclasses is achieved by defining functions or just type declarations that we then implement.
So when we say that a type is an instance of a typeclass, we mean that we can use the functions that the typeclass defines with that type.

Typeclasses have pretty much nothing to do with classes in languages like Java or Python.
This confuses many people, so I want you to forget everything you know about classes in imperative languages right now.

For example, the `Eq` typeclass is for stuff that can be equated.
It defines the functions `==` and `/=`.
If we have a type (say, `Car`) and comparing two cars with the equality function `==` makes sense, then it makes sense for `Car` to be an instance of `Eq`.

This is how the `Eq` class is defined in the standard prelude:

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
    x == y = not (x /= y)
    x /= y = not (x == y)
```

Woah, woah, woah!
Some new strange syntax and keywords there!
Don't worry, this will all be clear in a second.
First off, when we write `class Eq a where`, this means that we're defining a new typeclass and that's called `Eq`.
The `a` is the type variable and it means that `a` will play the role of the type that we will soon be making an instance of `Eq`.
It doesn't have to be called `a`, it doesn't even have to be one letter, it just has to be a lowercase word.
Then, we define several functions.
It's not mandatory to implement the function bodies themselves, we just have to specify the type declarations for the functions.

::: {.hintbox}
Some people might understand this better if we wrote `class Eq equatable where` and then specified the type declarations like `(==) :: equatable -> equatable -> Bool`.
:::

Anyway, we *did* implement the function bodies for the functions that `Eq` defines, only we defined them in terms of mutual recursion.
We said that two instances of `Eq` are equal if they are not different and they are different if they are not equal.
We didn't have to do this, really, but we did and we'll see how this helps us soon.

::: {.hintbox}
If we have say `class Eq a where` and then define a type declaration within that class like `(==) :: a -> a -> Bool`, then when we examine the type of that function later on, it will have the type of `(Eq a) => a -> a -> Bool`.
:::

So once we have a class, what can we do with it?
Well, not much, really.
But once we start making types instances of that class, we start getting some nice functionality.
So check out this type:

```{.haskell:hs}
data TrafficLight = Red | Yellow | Green
```

It defines the states of a traffic light.
Notice how we didn't derive any class instances for it.
That's because we're going to write up some instances by hand, even though we could derive them for types like `Eq` and `Show`.
Here's how we make it an instance of `Eq`.

```{.haskell:hs}
instance Eq TrafficLight where
    Red == Red = True
    Green == Green = True
    Yellow == Yellow = True
    _ == _ = False
```

We did it by using the `instance` keyword.
So `class` is for defining new typeclasses and `instance` is for making our types instances of typeclasses.
When we were defining `Eq`, we wrote `class Eq a where` and we said that `a` plays the role of whichever type will be made an instance later on.
We can see that clearly here, because when we're making an instance, we write `instance Eq TrafficLight where`.
We replace the `a` with the actual type.

Because `==` was defined in terms of `/=` and vice versa in the `class` declaration, we only had to overwrite one of them in the instance declaration.
That's called the minimal complete definition for the typeclass --- the minimum of functions that we have to implement so that our type can behave like the class advertises.
To fulfill the minimal complete definition for `Eq`, we have to overwrite either one of `==` or `/=`.
If `Eq` was defined simply like this:

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
```

we'd have to implement both of these functions when making a type an instance of it, because Haskell wouldn't know how these two functions are related.
The minimal complete definition would then be: both `==` and `/=`.

You can see that we implemented `==` simply by doing pattern matching.
Since there are many more cases where two lights aren't equal, we specified the ones that are equal and then just did a catch-all pattern saying that if it's none of the previous combinations, then two lights aren't equal.

Let's make this an instance of `Show` by hand, too.
To satisfy the minimal complete definition for `Show`, we just have to implement its `show` function, which takes a value and turns it into a string.

```{.haskell:hs}
instance Show TrafficLight where
    show Red = "Red light"
    show Yellow = "Yellow light"
    show Green = "Green light"
```

Once again, we used pattern matching to achieve our goals.
Let's see how it works in action:

```{.haskell:hs}
ghci> Red == Red
True
ghci> Red == Yellow
False
ghci> Red `elem` [Red, Yellow, Green]
True
ghci> [Red, Yellow, Green]
[Red light,Yellow light,Green light]
```

Nice.
We could have just derived `Eq` and it would have had the same effect (but we didn't for educational purposes).
However, deriving `Show` would have just directly translated the value constructors to strings.
But if we want lights to appear like `"Red light"`, then we have to make the instance declaration by hand.

You can also make typeclasses that are subclasses of other typeclasses.
The `class` declaration for `Num` is a bit long, but here's the first part:

```{.haskell:hs}
class (Eq a) => Num a where
   ...
```

As we mentioned previously, there are a lot of places where we can cram in class constraints.
So this is just like writing `class Num a where`, only we state that our type `a` must be an instance of `Eq`.
We're essentially saying that we have to make a type an instance of `Eq` before we can make it an instance of `Num`.
Before some type can be considered a number, it makes sense that we can determine whether values of that type can be equated or not.
That's all there is to subclassing really, it's just a class constraint on a `class` declaration!
When defining function bodies in the `class` declaration or when defining them in `instance` declarations, we can assume that `a` is a part of `Eq` and so we can use `==` on values of that type.

But how are the `Maybe` or list types made as instances of typeclasses?
What makes `Maybe` different from, say, `TrafficLight` is that `Maybe` in itself isn't a concrete type, it's a type constructor that takes one type parameter (like `Char` or something) to produce a concrete type (like `Maybe Char`).
Let's take a look at the `Eq` typeclass again:

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
    x == y = not (x /= y)
    x /= y = not (x == y)
```

From the type declarations, we see that the `a` is used as a concrete type because all the types in functions have to be concrete (remember, you can't have a function of the type `a -> Maybe` but you can have a function of `a -> Maybe a` or `Maybe Int -> Maybe String`).
That's why we can't do something like

```{.haskell:hs}
instance Eq Maybe where
    ...
```

Because like we've seen, the `a` has to be a concrete type but `Maybe` isn't a concrete type.
It's a type constructor that takes one parameter and then produces a concrete type.
It would also be tedious to write `instance Eq (Maybe Int) where`, `instance Eq (Maybe Char) where`, etc. for every type ever.
So we could write it out like so:

```{.haskell:hs}
instance Eq (Maybe m) where
    Just x == Just y = x == y
    Nothing == Nothing = True
    _ == _ = False
```

This is like saying that we want to make all types of the form `Maybe something` an instance of `Eq`.
We actually could have written `(Maybe something)`, but we usually opt for single letters to be true to the Haskell style.
The `(Maybe m)` here plays the role of the `a` from `class Eq a where`.
While `Maybe` isn't a concrete type, `Maybe m` is.
By specifying a type parameter (`m`, which is in lowercase), we said that we want all types that are in the form of `Maybe m`, where `m` is any type, to be an instance of `Eq`.

There's one problem with this though.
Can you spot it?
We use `==` on the contents of the `Maybe` but we have no assurance that what the `Maybe` contains can be used with `Eq`!
That's why we have to modify our `instance` declaration like this:

```{.haskell:hs}
instance (Eq m) => Eq (Maybe m) where
    Just x == Just y = x == y
    Nothing == Nothing = True
    _ == _ = False
```

We had to add a class constraint!
With this `instance` declaration, we say this: we want all types of the form `Maybe m` to be part of the `Eq` typeclass, but only those types where the `m` (so what's contained inside the `Maybe`) is also a part of `Eq`.
This is actually how Haskell would derive the instance too.

Most of the times, class constraints in `class` declarations are used for making a typeclass a subclass of another typeclass and class constraints in `instance` declarations are used to express requirements about the contents of some type.
For instance, here we required the contents of the `Maybe` to also be part of the `Eq` typeclass.

When making instances, if you see that a type is used as a concrete type in the type declarations (like the `a` in `a -> a -> Bool`), you have to supply type parameters and add parentheses so that you end up with a concrete type.

::: {.hintbox}
Take into account that the type you're trying to make an instance of will replace the parameter in the `class` declaration.
The `a` from `class Eq a where` will be replaced with a real type when you make an instance, so try mentally putting your type into the function type declarations as well.
`(==) :: Maybe -> Maybe -> Bool` doesn't make much sense but `(==) :: (Eq m) => Maybe m -> Maybe m -> Bool` does.
But this is just something to think about, because `==` will always have a type of `(==) :: (Eq a) => a -> a -> Bool`, no matter what instances we make.
:::

Ooh, one more thing, check this out!
If you want to see what the instances of a typeclass are, just do `:info YourTypeClass` in GHCi.
So typing `:info Num` will show which functions the typeclass defines and it will give you a list of the types in the typeclass.
`:info` works for types and type constructors too.
If you do `:info Maybe`, it will show you all the typeclasses that `Maybe` is an instance of.
Also `:info` can show you the type declaration of a function.
I think that's pretty cool.

## A yes-no typeclass {#a-yes-no-typeclass}

![yesno](assets/images/making-our-own-types-and-typeclasses/yesno.png){.left width=201 height=111}

In JavaScript and some other weakly typed languages, you can put almost anything inside an if expression.
For example, you can do all of the following: `if (0) alert("YEAH!") else alert("NO!")`, `if ("") alert ("YEAH!") else alert("NO!")`, `if (false) alert("YEAH") else alert("NO!)`, etc. and all of these will throw an alert of `NO!`.
If you do `if ("WHAT") alert ("YEAH") else alert("NO!")`, it will alert a `"YEAH!"` because JavaScript considers non-empty strings to be a sort of true-ish value.

Even though strictly using `Bool` for boolean semantics works better in Haskell, let's try and implement that JavaScript-ish behavior anyway.
For fun!
Let's start out with a `class` declaration.

```{.haskell:hs}
class YesNo a where
    yesno :: a -> Bool
```

Pretty simple.
The `YesNo` typeclass defines one function.
That function takes one value of a type that can be considered to hold some concept of true-ness and tells us for sure if it's true or not.
Notice that from the way we use the `a` in the function, `a` has to be a concrete type.

Next up, let's define some instances.
For numbers, we'll assume that (like in JavaScript) any number that isn't 0 is true-ish and 0 is false-ish.

```{.haskell:hs}
instance YesNo Int where
    yesno 0 = False
    yesno _ = True
```

Empty lists (and by extensions, strings) are a no-ish value, while non-empty lists are a yes-ish value.

```{.haskell:hs}
instance YesNo [a] where
    yesno [] = False
    yesno _ = True
```

Notice how we just put in a type parameter `a` in there to make the list a concrete type, even though we don't make any assumptions about the type that's contained in the list.
What else, hmm ...
I know, `Bool` itself also holds true-ness and false-ness and it's pretty obvious which is which.

```{.haskell:hs}
instance YesNo Bool where
    yesno = id
```

Huh?
What's `id`?
It's just a standard library function that takes a parameter and returns the same thing, which is what we would be writing here anyway.

Let's make `Maybe a` an instance too.

```{.haskell:hs}
instance YesNo (Maybe a) where
    yesno (Just _) = True
    yesno Nothing = False
```

We didn't need a class constraint because we made no assumptions about the contents of the `Maybe`.
We just said that it's true-ish if it's a `Just` value and false-ish if it's a `Nothing`.
We still had to write out `(Maybe a)` instead of just `Maybe` because if you think about it, a `Maybe -> Bool` function can't exist (because `Maybe` isn't a concrete type), whereas a `Maybe a -> Bool` is fine and dandy.
Still, this is really cool because now, any type of the form `Maybe something` is part of `YesNo` and it doesn't matter what that `something` is.

Previously, we defined a `Tree a` type, that represented a binary search tree.
We can say an empty tree is false-ish and anything that's not an empty tree is true-ish.

```{.haskell:hs}
instance YesNo (Tree a) where
    yesno EmptyTree = False
    yesno _ = True
```

Can a traffic light be a yes or no value?
Sure.
If it's red, you stop.
If it's green, you go.
If it's yellow?
Eh, I usually run the yellows because I live for adrenaline.

```{.haskell:hs}
instance YesNo TrafficLight where
    yesno Red = False
    yesno _ = True
```

Cool, now that we have some instances, let's go play!

```{.haskell:hs}
ghci> yesno $ length []
False
ghci> yesno "haha"
True
ghci> yesno ""
False
ghci> yesno $ Just 0
True
ghci> yesno True
True
ghci> yesno EmptyTree
False
ghci> yesno []
False
ghci> yesno [0,0,0]
True
ghci> :t yesno
yesno :: (YesNo a) => a -> Bool
```

Right, it works!
Let's make a function that mimics the if statement, but it works with `YesNo` values.

```{.haskell:hs}
yesnoIf :: (YesNo y) => y -> a -> a -> a
yesnoIf yesnoVal yesResult noResult = if yesno yesnoVal then yesResult else noResult
```

Pretty straightforward.
It takes a yes-no-ish value and two things.
If the yes-no-ish value is more of a yes, it returns the first of the two things, otherwise it returns the second of them.

```{.haskell:hs}
ghci> yesnoIf [] "YEAH!" "NO!"
"NO!"
ghci> yesnoIf [2,3,4] "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf True "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf (Just 500) "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf Nothing "YEAH!" "NO!"
"NO!"
```

## The Functor typeclass {#the-functor-typeclass}

So far, we've encountered a lot of the typeclasses in the standard library.
We've played with `Ord`, which is for stuff that can be ordered.
We've palled around with `Eq`, which is for things that can be equated.
We've seen `Show`, which presents an interface for types whose values can be displayed as strings.
Our good friend `Read` is there whenever we need to convert a string to a value of some type.
And now, we're going to take a look at the `Functor`{.label .class} typeclass, which is basically for things that can be mapped over.
You're probably thinking about lists now, since mapping over lists is such a dominant idiom in Haskell.
And you're right, the list type is part of the `Functor` typeclass.

What better way to get to know the `Functor` typeclass than to see how it's implemented?
Let's take a peek.

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

![I AM FUNCTOOOOR!!!](assets/images/making-our-own-types-and-typeclasses/functor.png){.right width=220 height=441}

Alright.
We see that it defines one function, `fmap`, and doesn't provide any default implementation for it.
The type of `fmap` is interesting.
In the definitions of typeclasses so far, the type variable that played the role of the type in the typeclass was a concrete type, like the `a` in `(==) :: (Eq a) => a -> a -> Bool`.
But now, the `f` is not a concrete type (a type that a value can hold, like `Int`, `Bool` or `Maybe String`), but a type constructor that takes one type parameter.
A quick refresher example: `Maybe Int` is a concrete type, but `Maybe` is a type constructor that takes one type as the parameter.
Anyway, we see that `fmap` takes a function from one type to another and a functor applied with one type and returns a functor applied with another type.

If this sounds a bit confusing, don't worry.
All will be revealed soon when we check out a few examples.
Hmm, this type declaration for `fmap` reminds me of something.
If you don't know what the type signature of `map` is, it's: `map :: (a -> b) -> [a] -> [b]`.

Ah, interesting!
It takes a function from one type to another and a list of one type and returns a list of another type.
My friends, I think we have ourselves a functor!
In fact, `map` is just a `fmap` that works only on lists.
Here's how the list is an instance of the `Functor` typeclass.

```{.haskell:hs}
instance Functor [] where
    fmap = map
```

That's it!
Notice how we didn't write `instance Functor [a] where`, because from `fmap :: (a -> b) -> f a -> f b`, we see that the `f` has to be a type constructor that takes one type.
`[a]` is already a concrete type (of a list with any type inside it), while `[]` is a type constructor that takes one type and can produce types such as `[Int]`, `[String]` or even `[[String]]`.

Since for lists, `fmap` is just `map`, we get the same results when using them on lists.

```{.haskell:hs}
map :: (a -> b) -> [a] -> [b]
ghci> fmap (*2) [1..3]
[2,4,6]
ghci> map (*2) [1..3]
[2,4,6]
```

What happens when we `map` or `fmap` over an empty list?
Well, of course, we get an empty list.
It just turns an empty list of type `[a]` into an empty list of type `[b]`.

Types that can act like a box can be functors.
You can think of a list as a box that has an infinite amount of little compartments and they can all be empty, one can be full and the others empty or a number of them can be full.
So, what else has the properties of being like a box?
For one, the `Maybe a` type.
In a way, it's like a box that can either hold nothing, in which case it has the value of `Nothing`, or it can hold one item, like `"HAHA"`, in which case it has a value of `Just "HAHA"`.
Here's how `Maybe` is a functor.

```{.haskell:hs}
instance Functor Maybe where
    fmap f (Just x) = Just (f x)
    fmap f Nothing = Nothing
```

Again, notice how we wrote `instance Functor Maybe where` instead of `instance Functor (Maybe m) where`, like we did when we were dealing with `Maybe` and `YesNo`.
`Functor` wants a type constructor that takes one type and not a concrete type.
If you mentally replace the `f`s with `Maybe`s, `fmap` acts like a `(a -> b) -> Maybe a -> Maybe b` for this particular type, which looks OK.
But if you replace `f` with `(Maybe m)`, then it would seem to act like a `(a -> b) -> Maybe m a -> Maybe m b`, which doesn't make any damn sense because `Maybe` takes just one type parameter.

Anyway, the `fmap` implementation is pretty simple.
If it's an empty value of `Nothing`, then just return a `Nothing`.
If we map over an empty box, we get an empty box.
It makes sense.
Just like if we map over an empty list, we get back an empty list.
If it's not an empty value, but rather a single value packed up in a `Just`, then we apply the function on the contents of the `Just`.

```{.haskell:hs}
ghci> fmap (++ " HEY GUYS IM INSIDE THE JUST") (Just "Something serious.")
Just "Something serious. HEY GUYS IM INSIDE THE JUST"
ghci> fmap (++ " HEY GUYS IM INSIDE THE JUST") Nothing
Nothing
ghci> fmap (*2) (Just 200)
Just 400
ghci> fmap (*2) Nothing
Nothing
```

Another thing that can be mapped over and made an instance of `Functor` is our `Tree a` type.
It can be thought of as a box in a way (holds several or no values) and the `Tree` type constructor takes exactly one type parameter.
If you look at `fmap` as if it were a function made only for `Tree`, its type signature would look like `(a -> b) -> Tree a -> Tree b`.
We're going to use recursion on this one.
Mapping over an empty tree will produce an empty tree.
Mapping over a non-empty tree will be a tree consisting of our function applied to the root value and its left and right subtrees will be the previous subtrees, only our function will be mapped over them.

```{.haskell:hs}
instance Functor Tree where
    fmap f EmptyTree = EmptyTree
    fmap f (Node x leftsub rightsub) = Node (f x) (fmap f leftsub) (fmap f rightsub)
```

```{.haskell:hs}
ghci> fmap (*2) EmptyTree
EmptyTree
ghci> fmap (*4) (foldr treeInsert EmptyTree [5,7,3,2,1,7])
Node 28 (Node 4 EmptyTree (Node 8 EmptyTree (Node 12 EmptyTree (Node 20 EmptyTree EmptyTree)))) EmptyTree
```

Nice!
Now how about `Either a b`?
Can this be made a functor?
The `Functor` typeclass wants a type constructor that takes only one type parameter but `Either` takes two.
Hmmm!
I know, we'll partially apply `Either` by feeding it only one parameter so that it has one free parameter.
Here's how `Either a` is a functor in the standard libraries:

```{.haskell:hs}
instance Functor (Either a) where
    fmap f (Right x) = Right (f x)
    fmap f (Left x) = Left x
```

Well well, what did we do here?
You can see how we made `Either a` an instance instead of just `Either`.
That's because `Either a` is a type constructor that takes one parameter, whereas `Either` takes two.
If `fmap` was specifically for `Either a`, the type signature would then be `(b -> c) -> Either a b -> Either a c` because that's the same as `(b -> c) -> (Either a) b -> (Either a) c`.
In the implementation, we mapped in the case of a `Right` value constructor, but we didn't in the case of a `Left`.
Why is that?
Well, if we look back at how the `Either a b` type is defined, it's kind of like:

```{.haskell:hs}
data Either a b = Left a | Right b
```

Well, if we wanted to map one function over both of them, `a` and `b` would have to be the same type.
I mean, if we tried to map a function that takes a string and returns a string and the `b` was a string but the `a` was a number, that wouldn't really work out.
Also, from seeing what `fmap`'s type would be if it operated only on `Either` values, we see that the first parameter has to remain the same while the second one can change and the first parameter is actualized by the `Left` value constructor.

This also goes nicely with our box analogy if we think of the `Left` part as sort of an empty box with an error message written on the side telling us why it's empty.

Maps from `Data.Map` can also be made a functor because they hold values (or not!).
In the case of `Map k v`, `fmap` will map a function `v -> v'` over a map of type `Map k v` and return a map of type `Map k v'`.

::: {.hintbox}
Note, the `'` has no special meaning in types just like it doesn't have special meaning when naming values.
It's used to denote things that are similar, only slightly changed.
:::

Try figuring out how `Map k` is made an instance of `Functor` by yourself!

With the `Functor` typeclass, we've seen how typeclasses can represent pretty cool higher-order concepts.
We've also had some more practice with partially applying types and making instances.
In one of the next chapters, we'll also take a look at some laws that apply for functors.

::: {.hintbox}
**Just one more thing!**
Functors should obey some laws so that they may have some properties that we can depend on and not think about too much.
If we use `fmap (+1)` over the list `[1,2,3,4]`, we expect the result to be `[2,3,4,5]` and not its reverse, `[5,4,3,2]`.
If we use `fmap (\a -> a)` (the identity function, which just returns its parameter) over some list, we expect to get back the same list as a result.
For example, if we gave the wrong functor instance to our `Tree` type, using `fmap` over a tree where the left subtree of a node only has elements that are smaller than the node and the right subtree only has nodes that are larger than the node might produce a tree where that's not the case.
We'll go over the functor laws in more detail in one of the next chapters.
:::

## Kinds and some type-foo {#kinds-and-some-type-foo}

![TYPE FOO MASTER](assets/images/making-our-own-types-and-typeclasses/typefoo.png){.right width=287 height=400}

Type constructors take other types as parameters to eventually produce concrete types.
That kind of reminds me of functions, which take values as parameters to produce values.
We've seen that type constructors can be partially applied (`Either String` is a type that takes one type and produces a concrete type, like `Either String Int`), just like functions can.
This is all very interesting indeed.
In this section, we'll take a look at formally defining how types are applied to type constructors, just like we took a look at formally defining how values are applied to functions by using type declarations.
**You don't really have to read this section to continue on your magical Haskell quest** and if you don't understand it, don't worry about it.
However, getting this will give you a very thorough understanding of the type system.

So, values like `3`, `"YEAH"` or `takeWhile` (functions are also values, because we can pass them around and such) each have their own type.
Types are little labels that values carry so that we can reason about the values.
But types have their own little labels, called **kinds**.
A kind is more or less the type of a type.
This may sound a bit weird and confusing, but it's actually a really cool concept.

What are kinds and what are they good for?
Well, let's examine the kind of a type by using the `:k` command in GHCi.

```{.haskell:hs}
ghci> :k Int
Int :: *
```

A star?
How quaint.
What does that mean?
A `*` means that the type is a concrete type.
A concrete type is a type that doesn't take any type parameters and values can only have types that are concrete types.
If I had to read `*` out loud (I haven't had to do that so far), I'd say *star* or just *type*.

Okay, now let's see what the kind of `Maybe` is.

```{.haskell:hs}
ghci> :k Maybe
Maybe :: * -> *
```

The `Maybe` type constructor takes one concrete type (like `Int`) and then returns a concrete type like `Maybe Int`.
And that's what this kind tells us.
Just like `Int -> Int` means that a function takes an `Int` and returns an `Int`, `* -> *` means that the type constructor takes one concrete type and returns a concrete type.
Let's apply the type parameter to `Maybe` and see what the kind of that type is.

```{.haskell:hs}
ghci> :k Maybe Int
Maybe Int :: *
```

Just like I expected!
We applied the type parameter to `Maybe` and got back a concrete type (that's what `* -> *` means).
A parallel (although not equivalent, types and kinds are two different things) to this is if we do `:t isUpper` and `:t isUpper 'A'`.
`isUpper` has a type of `Char -> Bool` and `isUpper 'A'` has a type of `Bool`, because its value is basically `True`.
Both those types, however, have a kind of `*`.

We used `:k` on a type to get its kind, just like we can use `:t` on a value to get its type.
Like we said, types are the labels of values and kinds are the labels of types and there are parallels between the two.

Let's look at another kind.

```{.haskell:hs}
ghci> :k Either
Either :: * -> * -> *
```

Aha, this tells us that `Either` takes two concrete types as type parameters to produce a concrete type.
It also looks kind of like a type declaration of a function that takes two values and returns something.
Type constructors are curried (just like functions), so we can partially apply them.

```{.haskell:hs}
ghci> :k Either String
Either String :: * -> *
ghci> :k Either String Int
Either String Int :: *
```

When we wanted to make `Either` a part of the `Functor` typeclass, we had to partially apply it because `Functor` wants types that take only one parameter while `Either` takes two.
In other words, `Functor` wants types of kind `* -> *` and so we had to partially apply `Either` to get a type of kind `* -> *` instead of its original kind `* -> * -> *`.
If we look at the definition of `Functor` again

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

we see that the `f` type variable is used as a type that takes one concrete type to produce a concrete type.
We know it has to produce a concrete type because it's used as the type of a value in a function.
And from that, we can deduce that types that want to be friends with `Functor` have to be of kind `* -> *`.

Now, let's do some type-foo.
Take a look at this typeclass that I'm just going to make up right now:

```{.haskell:hs}
class Tofu t where
    tofu :: j a -> t a j
```

Man, that looks weird.
How would we make a type that could be an instance of that strange typeclass?
Well, let's look at what its kind would have to be.
Because `j a` is used as the type of a value that the `tofu` function takes as its parameter, `j a` has to have a kind of `*`.
We assume `*` for `a` and so we can infer that `j` has to have a kind of `* -> *`.
We see that `t` has to produce a concrete value too and that it takes two types.
And knowing that `a` has a kind of `*` and `j` has a kind of `* -> *`, we infer that `t` has to have a kind of `* -> (* -> *) -> *`.
So it takes a concrete type (`a`), a type constructor that takes one concrete type (`j`) and produces a concrete type.
Wow.

OK, so let's make a type with a kind of `* -> (* -> *) -> *`.
Here's one way of going about it.

```{.haskell:hs}
data Frank a b  = Frank {frankField :: b a} deriving (Show)
```

How do we know this type has a kind of `* -> (* -> *) - > *`?
Well, fields in ADTs are made to hold values, so they must be of kind `*`, obviously.
We assume `*` for `a`, which means that `b` takes one type parameter and so its kind is `* -> *`.
Now we know the kinds of both `a` and `b` and because they're parameters for `Frank`, we see that `Frank` has a kind of `* -> (* -> *) -> *` The first `*` represents `a` and the `(* -> *)` represents `b`.
Let's make some `Frank` values and check out their types.

```{.haskell:hs}
ghci> :t Frank {frankField = Just "HAHA"}
Frank {frankField = Just "HAHA"} :: Frank [Char] Maybe
ghci> :t Frank {frankField = Node 'a' EmptyTree EmptyTree}
Frank {frankField = Node 'a' EmptyTree EmptyTree} :: Frank Char Tree
ghci> :t Frank {frankField = "YES"}
Frank {frankField = "YES"} :: Frank Char []
```

Hmm.
Because `frankField` has a type of form `a b`, its values must have types that are of a similar form as well.
So they can be `Just "HAHA"`, which has a type of `Maybe [Char]` or it can have a value of `['Y','E','S']`, which has a type of `[Char]` (if we used our own list type for this, it would have a type of `List Char`).
And we see that the types of the `Frank` values correspond with the kind for `Frank`.
`[Char]` has a kind of `*` and `Maybe` has a kind of `* -> *`.
Because in order to have a value, it has to be a concrete type and thus has to be fully applied, every value of `Frank blah blaah` has a kind of `*`.

Making `Frank` an instance of `Tofu` is pretty simple.
We see that `tofu` takes a `j a` (so an example type of that form would be `Maybe Int`) and returns a `t a j`.
So if we replace `t` with `Frank`, `a` with `Int`, and `j` with `Maybe`, the result type would be `Frank Int Maybe`.

```{.haskell:hs}
instance Tofu Frank where
    tofu x = Frank x
```

```{.haskell:hs}
ghci> tofu (Just 'a') :: Frank Char Maybe
Frank {frankField = Just 'a'}
ghci> tofu ["HELLO"] :: Frank [Char] []
Frank {frankField = ["HELLO"]}
```

Not very useful, but we did flex our type muscles.
Let's do some more type-foo.
We have this data type:

```{.haskell:hs}
data Barry t k p = Barry { yabba :: p, dabba :: t k }
```

And now we want to make it an instance of `Functor`.
`Functor` wants types of kind `* -> *` but `Barry` doesn't look like it has that kind.
What is the kind of `Barry`?
Well, we see it takes three type parameters, so it's going to be `something -> something -> something -> *`.
It's safe to say that `p` is a concrete type and thus has a kind of `*`.
For `k`, we assume `*` and so by extension, `t` has a kind of `* -> *`.
Now let's just replace those kinds with the *somethings* that we used as placeholders and we see it has a kind of `(* -> *) -> * -> * -> *`.
Let's check that with GHCi.

```{.haskell:hs}
ghci> :k Barry
Barry :: (* -> *) -> * -> * -> *
```

Ah, we were right.
How satisfying.
Now, to make this type a part of `Functor` we have to partially apply the first two type parameters so that we're left with `* -> *`.
That means that the start of the instance declaration will be: `instance Functor (Barry a b) where`.
If we look at `fmap` as if it was made specifically for `Barry`, it would have a type of `fmap :: (a -> b) -> Barry c d a -> Barry c d b`, because we just replace the `Functor`'s `f` with `Barry c d`.
The third type parameter from `Barry` will have to change and we see that it's conveniently in its own field.

```{.haskell:hs}
instance Functor (Barry a b) where
    fmap f (Barry {yabba = x, dabba = y}) = Barry {yabba = f x, dabba = y}
```

There we go!
We just mapped the `f` over the first field.

In this section, we took a good look at how type parameters work and kind of formalized them with kinds, just like we formalized function parameters with type declarations.
We saw that there are interesting parallels between functions and type constructors.
They are, however, two completely different things.
When working on real Haskell, you usually won't have to mess with kinds and do kind inference by hand like we did now.
Usually, you just have to partially apply your own type to `* -> *` or `*` when making it an instance of one of the standard typeclasses, but it's good to know how and why that actually works.
It's also interesting to see that types have little types of their own.
Again, you don't really have to understand everything we did here to read on, but if you understand how kinds work, chances are that you have a very solid grasp of Haskell's type system.

