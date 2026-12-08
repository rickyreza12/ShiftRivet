import java.util.Scanner;
class Main {
    static int discount(int total) { return total >= 100 ? 10 : 0; }
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        while (scanner.hasNextInt()) System.out.println(discount(scanner.nextInt()));
    }
}
