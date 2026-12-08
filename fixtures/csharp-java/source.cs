using System;
class Program {
    static int Discount(int total) => total >= 100 ? 10 : 0;
    static void Main() {
        string? line;
        while ((line = Console.ReadLine()) != null) Console.WriteLine(Discount(int.Parse(line)));
    }
}
