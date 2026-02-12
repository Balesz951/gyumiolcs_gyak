using System;
using System.Collections.Generic;
using System.Windows.Forms;
using gyumolcs.Models;
using gyumolcs.Services;

namespace gyumolcs
{
    public partial class Form1 : Form
    {
        ApiService api = new ApiService();

        public Form1()
        {
            InitializeComponent();
            LoadData();
        }

        private async void LoadData()
        {
            List<Gyumolcs> fruits = await api.GetFruits();
            dgvFruits.DataSource = fruits;

            dgvFruits.Columns["nev_eng"].Visible = false;
            dgvFruits.Columns["alt_szoveg"].Visible = false;
            dgvFruits.Columns["src"].Visible = false;
        }

        private async void btnAdd_Click(object sender, EventArgs e)
        {
            var uj = new Gyumolcs
            {
                nev = "Új gyümölcs",
                megjegyzes = "",
                alt_szoveg = "alt",
                src = "kep.jpg"
            };

            await api.AddFruit(uj);
            LoadData();
        }

        private async void btnEdit_Click(object sender, EventArgs e)
        {
            if (dgvFruits.CurrentRow?.DataBoundItem is Gyumolcs g)
            {
                g.nev += " (módosítva)";
                await api.UpdateFruit(g.gyumolcsid, g);
                LoadData();
            }
        }

        private async void btnDelete_Click(object sender, EventArgs e)
        {
            if (dgvFruits.CurrentRow?.DataBoundItem is Gyumolcs g)
            {
                var confirm = MessageBox.Show(
                    $"Biztos törlöd: {g.nev}?",
                    "Megerősítés",
                    MessageBoxButtons.YesNo);

                if (confirm == DialogResult.Yes)
                {
                    await api.DeleteFruit(g.gyumolcsid);
                    LoadData();
                }
            }
        }
    }
}
