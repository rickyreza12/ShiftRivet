use std::io::{self, BufRead};
fn points(purchases: i64) -> i64 { purchases.div_euclid(5) * 2 }
fn main() {
    for line in io::stdin().lock().lines() {
        let value: i64 = line.unwrap().parse().unwrap();
        println!("{}", points(value));
    }
}
