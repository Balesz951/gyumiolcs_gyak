using System;
using MySql.Data.MySqlClient;

namespace gyumolcs
{
    class Program
    {
        static string connStr = "server=localhost;Port=3307;Database=gyumolcs_db;user=root;password=;";

        static void Main(string[] args)
        {
            Console.WriteLine(" Gyümölcs Nyilvántartás – Statisztikák\n");

            using (MySqlConnection conn = new MySqlConnection(connStr))
            {
                try
                {
                    conn.Open();

                    OsszesMennyiseg(conn);
                    OsszErtek(conn);
                    LegdragabbGyumolcs(conn);
                    AlmaOsszertek(conn);
                    LegtobbszorErkezett(conn);
                    FebruarisSzallitmanyok(conn);
                }
                catch (Exception ex)
                {
                    Console.WriteLine("Hiba történt: " + ex.Message);
                }
            }

            Console.WriteLine("\nNyomj meg egy gombot a kilépéshez...");
            Console.ReadKey();
        }

        // 1. Összes mennyiség
        static void OsszesMennyiseg(MySqlConnection conn)
        {
            string sql = "SELECT SUM(mennyiseg) FROM erkezes";
            MySqlCommand cmd = new MySqlCommand(sql, conn);

            object result = cmd.ExecuteScalar();
            Console.WriteLine($"1️⃣ Összes gyümölcs mennyisége: {result} db");
        }

        // 2. Összérték
        static void OsszErtek(MySqlConnection conn)
        {
            string sql = "SELECT SUM(mennyiseg * egysegar) FROM erkezes";
            MySqlCommand cmd = new MySqlCommand(sql, conn);

            object result = cmd.ExecuteScalar();
            Console.WriteLine($"2️⃣ Összes gyümölcs értéke: {result} Ft");
        }

        // 3. Legdrágább gyümölcs
        static void LegdragabbGyumolcs(MySqlConnection conn)
        {
            string sql = @"
                SELECT g.nev, e.egysegar
                FROM erkezes e
                JOIN gyumolcs g ON e.gyumolcsid = g.gyumolcsid
                ORDER BY e.egysegar DESC
                LIMIT 1";

            MySqlCommand cmd = new MySqlCommand(sql, conn);
            using (var reader = cmd.ExecuteReader())
            {
                if (reader.Read())
                {
                    Console.WriteLine($"3️⃣ Legdrágább gyümölcs: {reader["nev"]} ({reader["egysegar"]} Ft)");
                }
            }
        }

        // 4. Alma összértéke
        static void AlmaOsszertek(MySqlConnection conn)
        {
            string sql = "SELECT SUM(mennyiseg * egysegar) FROM erkezes WHERE gyumolcsid = 1";
            MySqlCommand cmd = new MySqlCommand(sql, conn);

            object result = cmd.ExecuteScalar();
            Console.WriteLine($"4️⃣ Alma összértéke: {result} Ft");
        }

        // 5. Legtöbbször érkezett gyümölcs
        static void LegtobbszorErkezett(MySqlConnection conn)
        {
            string sql = @"
                SELECT g.nev, COUNT(*) AS db
                FROM erkezes e
                JOIN gyumolcs g ON e.gyumolcsid = g.gyumolcsid
                GROUP BY g.gyumolcsid
                ORDER BY db DESC
                LIMIT 1";

            MySqlCommand cmd = new MySqlCommand(sql, conn);
            using (var reader = cmd.ExecuteReader())
            {
                if (reader.Read())
                {
                    Console.WriteLine($"5️⃣ Legtöbbször érkezett: {reader["nev"]} ({reader["db"]} alkalom)");
                }
            }
        }

        // 6. 2026 februári szállítmányok
        static void FebruarisSzallitmanyok(MySqlConnection conn)
        {
            string sql = @"
                SELECT COUNT(*)
                FROM erkezes
                WHERE YEAR(erkezett) = 2026
                  AND MONTH(erkezett) = 2";

            MySqlCommand cmd = new MySqlCommand(sql, conn);
            object result = cmd.ExecuteScalar();

            Console.WriteLine($"6️⃣ 2026 februári szállítmányok száma: {result} db");
        }
    }
}
