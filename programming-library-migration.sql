-- Sokara programming reference library seed (safe to re-run)

-- Uses the existing knowledge table from brain_v1.sql.

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_python','مرجع لغة البرمجة: Python','لغة عامة سهلة القراءة للأتمتة والويب والبيانات والذكاء الاصطناعي.
الوثائق الرسمية: https://docs.python.org/3/
الموضوعات: المتغيرات والأنواع، القوائم والقواميس والمجموعات، الشروط والحلقات، الدوال وtype hints، الاستثناءات، الملفات، الوحدات والحزم وvenv وpip، البرمجة الكائنية، generators وasyncio، الاختبارات بـ unittest/pytest، إدارة الاعتماديات.
مثال تأسيسي:
```python
name = "Sokara"
items = [1, 2, 3]
for item in items:
    print(item)

def greet(name: str) -> str:
    return f"Hello, {name}"
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://docs.python.org/3/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_javascript','مرجع لغة البرمجة: JavaScript','لغة الويب الأساسية، تعمل في المتصفح وبيئات الخادم مثل Node.js.
الوثائق الرسمية: https://developer.mozilla.org/en-US/docs/Web/JavaScript
الموضوعات: let/const والأنواع، الدوال وarrow functions، النطاق والإغلاق، arrays/objects، destructuring وspread، modules، DOM والأحداث، fetch وJSON، promises وasync/await، معالجة الأخطاء، Node.js وnpm، الاختبارات، XSS وCSP والتحقق من المدخلات.
مثال تأسيسي:
```javascript
const items = [1, 2, 3];
const doubled = items.map(n => n * 2);

async function loadUser(id) {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://developer.mozilla.org/en-US/docs/Web/JavaScript',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_typescript','مرجع لغة البرمجة: TypeScript','JavaScript مع نظام أنواع ساكن يساعد على اكتشاف أخطاء مبكراً.
الوثائق الرسمية: https://www.typescriptlang.org/docs/
الموضوعات: الأنواع الأساسية، interfaces وtype aliases، unions/intersections، generics، narrowing، enums بحذر، utility types، modules، tsconfig، strict mode، typing للـ API والـ DOM، declaration files.
مثال تأسيسي:
```typescript
type User = { id: number; name: string };
function greet(user: User): string {
  return `Hello ${user.name}`;
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://www.typescriptlang.org/docs/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_html-css','مرجع لغة البرمجة: HTML & CSS','تقنيات بناء هيكل صفحات الويب وتنسيقها وإتاحتها.
الوثائق الرسمية: https://developer.mozilla.org/en-US/docs/Learn
الموضوعات: HTML semantic، forms، accessibility وARIA عند الحاجة، responsive design، box model، cascade وspecificity، Flexbox، Grid، positioning، custom properties، media queries، animations، performance وSEO.
مثال تأسيسي:
```html
<main class="card">
  <h1>Hello</h1>
  <button type="button">Start</button>
</main>
```
```css
.card { max-width: 40rem; margin: auto; padding: 1rem; }
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://developer.mozilla.org/en-US/docs/Learn',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_java','مرجع لغة البرمجة: Java','لغة متعددة المنصات شائعة في الأنظمة المؤسسية وتطبيقات Android والخدمات.
الوثائق الرسمية: https://docs.oracle.com/en/java/
الموضوعات: JVM وJDK، الأنواع والتحكم، classes وinterfaces، generics، collections، exceptions، streams وlambdas، concurrency، records، packages، Maven/Gradle، JUnit، إدارة الذاكرة.
مثال تأسيسي:
```java
import java.util.List;

public class Main {
  public static void main(String[] args) {
    List<String> names = List.of("Sokara", "AI");
    names.forEach(System.out::println);
  }
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://docs.oracle.com/en/java/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_cpp','مرجع لغة البرمجة: C++','لغة عالية الأداء للأنظمة والألعاب والبرمجيات التي تحتاج تحكماً بالموارد.
الوثائق الرسمية: https://en.cppreference.com/w/
الموضوعات: الأنواع وRAII، المؤشرات والمراجع، classes، templates، STL، iterators، smart pointers، move semantics، exceptions، concurrency، CMake، sanitizers، undefined behavior.
مثال تأسيسي:
```cpp
#include <iostream>
#include <vector>
int main() {
  std::vector<int> values{1, 2, 3};
  for (int value : values) std::cout << value << "\n";
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://en.cppreference.com/w/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_c','مرجع لغة البرمجة: C','لغة منخفضة المستوى لبناء الأنظمة والبرمجيات المضمنة.
الوثائق الرسمية: https://en.cppreference.com/w/c
الموضوعات: الأنواع والتحويلات، التحكم، الدوال، arrays وstrings، pointers، structs وunions، dynamic memory، headers، preprocessing، file I/O، undefined behavior، compiler warnings وsanitizers.
مثال تأسيسي:
```c
#include <stdio.h>
int main(void) {
  int value = 42;
  printf("%d\n", value);
  return 0;
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://en.cppreference.com/w/c',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_csharp','مرجع لغة البرمجة: C#','لغة .NET لتطبيقات الويب وسطح المكتب والخدمات والألعاب.
الوثائق الرسمية: https://learn.microsoft.com/dotnet/csharp/
الموضوعات: أنواع وLINQ، classes وrecords، interfaces، generics، nullable reference types، exceptions، async/await، collections، dependency injection، ASP.NET Core، Entity Framework، xUnit.
مثال تأسيسي:
```csharp
var names = new[] { "Sokara", "AI" };
foreach (var name in names)
    Console.WriteLine(name);

static async Task<string> LoadAsync(HttpClient http) =>
    await http.GetStringAsync("https://example.com");
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://learn.microsoft.com/dotnet/csharp/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_php','مرجع لغة البرمجة: PHP','لغة خادم شائعة لتطبيقات الويب وأنظمة إدارة المحتوى.
الوثائق الرسمية: https://www.php.net/manual/en/
الموضوعات: syntax وtypes، arrays، functions، OOP، namespaces، Composer، exceptions، PDO وprepared statements، sessions، HTTP، Laravel، PHPUnit، escaping وCSRF وpassword hashing.
مثال تأسيسي:
```php
<?php
function greet(string $name): string {
    return "Hello, " . $name;
}
echo greet("Sokara");
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://www.php.net/manual/en/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_sql','مرجع لغة البرمجة: SQL','لغة تعريف واستعلام ومعالجة البيانات في قواعد البيانات العلائقية.
الوثائق الرسمية: https://www.postgresql.org/docs/
الموضوعات: SELECT وJOIN، WHERE وGROUP BY، subqueries وCTE، INSERT/UPDATE/DELETE، constraints، indexes، transactions وACID، normalization، views، query plans، parameterized queries، فروق PostgreSQL/MySQL/SQLite.
مثال تأسيسي:
```sql
SELECT status, COUNT(*) AS total
FROM trips
WHERE created_at >= CURRENT_DATE
GROUP BY status
ORDER BY total DESC;
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://www.postgresql.org/docs/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_go','مرجع لغة البرمجة: Go','لغة بسيطة ومتزامنة مناسبة للخدمات والبنية التحتية.
الوثائق الرسمية: https://go.dev/doc/
الموضوعات: packages وmodules، slices/maps، structs وinterfaces، errors، goroutines، channels، context، HTTP، testing، gofmt، go vet، race detector، memory model.
مثال تأسيسي:
```go
package main
import "fmt"
func main() {
    for _, name := range []string{"Sokara", "AI"} {
        fmt.Println(name)
    }
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://go.dev/doc/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_rust','مرجع لغة البرمجة: Rust','لغة أنظمة تركّز على سلامة الذاكرة والأداء دون garbage collector تقليدي.
الوثائق الرسمية: https://doc.rust-lang.org/book/
الموضوعات: ownership وborrowing، references وlifetimes، structs/enums، pattern matching، Result/Option، traits وgenerics، iterators، Cargo، threads، async ecosystem، unsafe boundaries.
مثال تأسيسي:
```rust
fn main() {
    let names = vec!["Sokara", "AI"];
    for name in &names {
        println!("{name}");
    }
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://doc.rust-lang.org/book/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_dart-flutter','مرجع لغة البرمجة: Dart & Flutter','Dart لغة تطبيقات وFlutter إطار لبناء واجهات متعددة المنصات.
الوثائق الرسمية: https://dart.dev/guides و https://docs.flutter.dev/
الموضوعات: Dart types وnull safety، futures وstreams، classes، packages، Flutter widgets، state management، navigation، forms، networking، testing، accessibility، build/release.
مثال تأسيسي:
```dart
void main() {
  final names = [''Sokara'', ''AI''];
  for (final name in names) {
    print(name);
  }
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://dart.dev/guides و https://docs.flutter.dev/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_kotlin','مرجع لغة البرمجة: Kotlin','لغة حديثة لـ JVM وAndroid مع دعم coroutines.
الوثائق الرسمية: https://kotlinlang.org/docs/home.html
الموضوعات: null safety، data classes، sealed classes، extension functions، collections، generics، coroutines وFlow، Gradle، Android architecture، tests.
مثال تأسيسي:
```kotlin
fun greet(name: String): String = "Hello, $name"
fun main() {
    listOf("Sokara", "AI").forEach(::println)
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://kotlinlang.org/docs/home.html',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_swift','مرجع لغة البرمجة: Swift','لغة Apple لتطوير تطبيقات iOS وmacOS وغيرها.
الوثائق الرسمية: https://docs.swift.org/swift-book/documentation/the-swift-programming-language/
الموضوعات: optionals، value/reference types، structs/classes، protocols، generics، closures، error handling، concurrency وasync/await، SwiftUI، XCTest، memory management.
مثال تأسيسي:
```swift
let names = ["Sokara", "AI"]
for name in names {
    print("Hello, \(name)")
}
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://docs.swift.org/swift-book/documentation/the-swift-programming-language/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_ruby','مرجع لغة البرمجة: Ruby','لغة ديناميكية معروفة ببساطتها وإطار Ruby on Rails.
الوثائق الرسمية: https://docs.ruby-lang.org/en/
الموضوعات: objects وblocks، modules وmixins، Enumerable، exceptions، gems وBundler، files، metaprogramming بحذر، Rails MVC، Active Record، RSpec، security.
مثال تأسيسي:
```ruby
names = ["Sokara", "AI"]
names.each { |name| puts "Hello, #{name}" }
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://docs.ruby-lang.org/en/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');

INSERT INTO knowledge (id,title,content,category,source,confidence) VALUES ('programming_ref_bash-powershell','مرجع لغة البرمجة: Bash & PowerShell','لغات وأصداف لأتمتة المهام وإدارة الأنظمة.
الوثائق الرسمية: https://www.gnu.org/software/bash/manual/ و https://learn.microsoft.com/powershell/
الموضوعات: المتغيرات والاقتباس، pipes وredirection، exit codes، loops/functions، التعامل مع الملفات، التعامل الآمن مع المدخلات، PowerShell objects، modules، remoting، secrets.
مثال تأسيسي:
```bash
#!/usr/bin/env bash
set -euo pipefail
printf ''Hello %s\n'' "Sokara"
```
```powershell
$name = ''Sokara''
Write-Output "Hello $name"
```
قواعد الجودة: التحقق من المدخلات، معالجة الأخطاء، الاختبارات، عدم تضمين الأسرار، وذكر إصدار اللغة والبيئة. هذا مرجع تأسيسي وليس بديلاً عن الوثائق الرسمية الكاملة.','programming_reference','Official documentation: https://www.gnu.org/software/bash/manual/ و https://learn.microsoft.com/powershell/',0.85) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content=excluded.content,category=excluded.category,source=excluded.source,confidence=excluded.confidence,updated_at=datetime('now');
