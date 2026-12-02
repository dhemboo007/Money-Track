/* =========================================
   MONEYTRACK
   FRONTEND JAVASCRIPT
========================================= */


const API =
    "http://localhost:3000/api/transaksi";


let dataGlobal = [];

let dataTampil = [];

let chartInstance = null;

let sortAscending = false;


/* =========================================
   LOAD DATA
========================================= */

async function loadData() {

    try {

        const response =
            await fetch(API);


        if (!response.ok) {

            throw new Error(
                "Gagal mengambil data"
            );

        }


        const data =
            await response.json();


        dataGlobal = data;


        applyFilters();


        getKurs();


    } catch (error) {

        console.error(
            "LOAD DATA ERROR:",
            error
        );


        alert(
            "Tidak dapat terhubung ke server.\n\n" +
            "Pastikan npm run dev sedang berjalan."
        );

    }

}


/* Jalankan saat halaman dibuka */

loadData();


/* =========================================
   RENDER TABLE
========================================= */

function renderTable(data) {

    const tbody =
        document.getElementById(
            "dataTransaksi"
        );


    tbody.innerHTML = "";


    if (data.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    class="empty-data">

                    📭 Tidak ada transaksi
                    yang sesuai dengan filter.

                </td>

            </tr>

        `;


        return;

    }


    data.forEach(item => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${formatTanggal(item.tanggal)}
            </td>

            <td>
                ${getKategoriIcon(item.kategori)}
                ${item.kategori}
            </td>

            <td>
                ${escapeHTML(
                    item.deskripsi || "-"
                )}
            </td>

            <td>
                Rp ${Number(
                    item.nominal
                ).toLocaleString("id-ID")}
            </td>

            <td>

                <button
                    class="edit-button"
                    onclick="editData(${item.id})">

                    ✏️ Edit

                </button>


                <button
                    class="delete-button"
                    onclick="hapusData(${item.id})">

                    🗑️ Hapus

                </button>

            </td>

        `;


        tbody.appendChild(row);

    });


    updateJumlahFilter(data.length);

}


/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent = text;


    return div.innerHTML;

}


/* =========================================
   FORMAT TANGGAL
========================================= */

function formatTanggal(tanggal) {

    if (!tanggal) {

        return "-";

    }


    const parts =
        tanggal.split("-");


    if (parts.length !== 3) {

        return tanggal;

    }


    return `${parts[2]}/${parts[1]}/${parts[0]}`;

}


/* =========================================
   ICON KATEGORI
========================================= */

function getKategoriIcon(kategori) {

    const icons = {

        "Makanan": "🍜",

        "Transportasi": "🛵",

        "Belanja": "🛍️",

        "Kuliah": "📚",

        "Hiburan": "🎮",

        "Lainnya": "📦"

    };


    return icons[kategori] || "📦";

}


/* =========================================
   FORM SUBMIT
========================================= */

document
    .getElementById("formTransaksi")
    .addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const id =
                document
                    .getElementById("id")
                    .value;


            const tanggal =
                document
                    .getElementById("tanggal")
                    .value;


            const kategori =
                document
                    .getElementById("kategori")
                    .value;


            const deskripsi =
                document
                    .getElementById("deskripsi")
                    .value
                    .trim();


            const nominal =
                Number(
                    document
                        .getElementById("nominal")
                        .value
                );


            /* VALIDASI */

            if (!tanggal) {

                alert(
                    "Tanggal wajib diisi."
                );

                return;

            }


            if (!kategori) {

                alert(
                    "Kategori wajib dipilih."
                );

                return;

            }


            if (!nominal || nominal <= 0) {

                alert(
                    "Nominal harus lebih dari Rp 0."
                );

                return;

            }


            const data = {

                tanggal: tanggal,

                kategori: kategori,

                deskripsi: deskripsi,

                nominal: nominal

            };


            try {

                let response;


                /* UPDATE */

                if (id) {

                    response =
                        await fetch(
                            `${API}/${id}`,
                            {

                                method: "PUT",

                                headers: {

                                    "Content-Type":
                                        "application/json"

                                },

                                body:
                                    JSON.stringify(
                                        data
                                    )

                            }
                        );

                }

                /* TAMBAH */

                else {

                    response =
                        await fetch(
                            API,
                            {

                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json"

                                },

                                body:
                                    JSON.stringify(
                                        data
                                    )

                            }
                        );

                }


                if (!response.ok) {

                    throw new Error(
                        "Gagal menyimpan transaksi"
                    );

                }


                /* RESET FORM */

                document
                    .getElementById(
                        "formTransaksi"
                    )
                    .reset();


                document
                    .getElementById("id")
                    .value = "";


                document
                    .getElementById(
                        "submitButton"
                    )
                    .innerText =
                    "➤ Simpan Transaksi";


                if (id) {

                    alert(
                        "Transaksi berhasil diperbarui!"
                    );

                } else {

                    alert(
                        "Transaksi berhasil ditambahkan!"
                    );

                }


                /* LOAD ULANG */

                await loadData();


            } catch (error) {

                console.error(
                    "SUBMIT ERROR:",
                    error
                );


                alert(
                    "Gagal menyimpan transaksi."
                );

            }

        }
    );


/* =========================================
   EDIT DATA
========================================= */

async function editData(id) {

    try {

        const response =
            await fetch(
                `${API}/${id}`
            );


        if (!response.ok) {

            throw new Error(
                "Data tidak ditemukan"
            );

        }


        const data =
            await response.json();


        document
            .getElementById("id")
            .value =
            data.id;


        document
            .getElementById("tanggal")
            .value =
            data.tanggal;


        document
            .getElementById("kategori")
            .value =
            data.kategori;


        document
            .getElementById("deskripsi")
            .value =
            data.deskripsi || "";


        document
            .getElementById("nominal")
            .value =
            data.nominal;


        document
            .getElementById(
                "submitButton"
            )
            .innerText =
            "✏️ Update Transaksi";


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });


    } catch (error) {

        console.error(error);


        alert(
            "Gagal mengambil data transaksi."
        );

    }

}


/* =========================================
   HAPUS DATA
========================================= */

async function hapusData(id) {

    const konfirmasi =
        confirm(
            "Yakin ingin menghapus transaksi ini?"
        );


    if (!konfirmasi) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/${id}`,
                {

                    method: "DELETE"

                }
            );


        if (!response.ok) {

            throw new Error(
                "Gagal menghapus"
            );

        }


        alert(
            "Transaksi berhasil dihapus!"
        );


        await loadData();


    } catch (error) {

        console.error(error);


        alert(
            "Gagal menghapus transaksi."
        );

    }

}


/* =========================================
   FILTER UTAMA
========================================= */

function applyFilters() {

    const search =
        document
            .getElementById("search")
            .value
            .toLowerCase()
            .trim();


    const kategori =
        document
            .getElementById(
                "filterKategori"
            )
            .value;


    const tanggalMulai =
        document
            .getElementById(
                "filterTanggalMulai"
            )
            .value;


    const tanggalAkhir =
        document
            .getElementById(
                "filterTanggalAkhir"
            )
            .value;


    dataTampil =
        dataGlobal.filter(item => {


            /* SEARCH */

            const text =
                (
                    (item.kategori || "") +
                    " " +
                    (item.deskripsi || "")
                )
                .toLowerCase();


            const cocokSearch =
                !search ||
                text.includes(search);


            /* KATEGORI */

            const cocokKategori =
                !kategori ||
                item.kategori === kategori;


            /* TANGGAL MULAI */

            const cocokTanggalMulai =
                !tanggalMulai ||
                item.tanggal >= tanggalMulai;


            /* TANGGAL AKHIR */

            const cocokTanggalAkhir =
                !tanggalAkhir ||
                item.tanggal <= tanggalAkhir;


            return (

                cocokSearch &&

                cocokKategori &&

                cocokTanggalMulai &&

                cocokTanggalAkhir

            );

        });


    /* Render */

    renderTable(dataTampil);


    /* Dashboard */

    updateDashboard(
        dataTampil
    );


    /* Chart */

    updateChart(
        dataTampil
    );

}


/* =========================================
   SEARCH
========================================= */

document
    .getElementById("search")
    .addEventListener(
        "input",
        applyFilters
    );


/* =========================================
   FILTER KATEGORI
========================================= */

document
    .getElementById(
        "filterKategori"
    )
    .addEventListener(
        "change",
        applyFilters
    );


/* =========================================
   FILTER TANGGAL MULAI
========================================= */

document
    .getElementById(
        "filterTanggalMulai"
    )
    .addEventListener(
        "change",
        applyFilters
    );


/* =========================================
   FILTER TANGGAL AKHIR
========================================= */

document
    .getElementById(
        "filterTanggalAkhir"
    )
    .addEventListener(
        "change",
        applyFilters
    );


/* =========================================
   UPDATE DASHBOARD
========================================= */

function updateDashboard(data) {

    let total = 0;


    data.forEach(item => {

        total +=
            Number(item.nominal) || 0;

    });


    /* TOTAL */

    document
        .getElementById(
            "totalPengeluaran"
        )
        .innerText =
        "Rp " +
        total.toLocaleString(
            "id-ID"
        );


    /* JUMLAH */

    document
        .getElementById(
            "jumlahTransaksi"
        )
        .innerText =
        data.length +
        " Data";


    /* KATEGORI TERBANYAK */

    const kategoriCount = {};


    data.forEach(item => {

        const kategori =
            item.kategori;


        if (!kategoriCount[kategori]) {

            kategoriCount[kategori] = 0;

        }


        kategoriCount[kategori]++;

    });


    let kategoriTerbanyak = "-";

    let jumlahTerbanyak = 0;


    Object.keys(
        kategoriCount
    ).forEach(kategori => {

        if (
            kategoriCount[kategori]
            >
            jumlahTerbanyak
        ) {

            jumlahTerbanyak =
                kategoriCount[kategori];

            kategoriTerbanyak =
                kategori;

        }

    });


    document
        .getElementById(
            "kategoriTerbanyak"
        )
        .innerText =
        kategoriTerbanyak;

}


/* =========================================
   JUMLAH DATA FILTER
========================================= */

function updateJumlahFilter(jumlah) {

    const element =
        document.getElementById(
            "jumlahFilter"
        );


    const total =
        dataGlobal.length;


    if (jumlah === total) {

        element.innerText =
            `Menampilkan semua ${total} transaksi`;

    } else {

        element.innerText =
            `Menampilkan ${jumlah} dari ${total} transaksi`;

    }

}


/* =========================================
   SORT NOMINAL
========================================= */

document
    .getElementById(
        "sortButton"
    )
    .addEventListener(
        "click",
        function () {

            sortAscending =
                !sortAscending;


            dataTampil.sort(
                (a, b) => {

                    const nilaiA =
                        Number(a.nominal);


                    const nilaiB =
                        Number(b.nominal);


                    if (sortAscending) {

                        return nilaiA - nilaiB;

                    }


                    return nilaiB - nilaiA;

                }
            );


            renderTable(
                dataTampil
            );

        }
    );


/* =========================================
   RESET FILTER
========================================= */

document
    .getElementById(
        "resetFilter"
    )
    .addEventListener(
        "click",
        function () {

            document
                .getElementById(
                    "search"
                )
                .value = "";


            document
                .getElementById(
                    "filterKategori"
                )
                .value = "";


            document
                .getElementById(
                    "filterTanggalMulai"
                )
                .value = "";


            document
                .getElementById(
                    "filterTanggalAkhir"
                )
                .value = "";


            applyFilters();

        }
    );


/* =========================================
   EXPORT CSV
========================================= */

document
    .getElementById(
        "exportButton"
    )
    .addEventListener(
        "click",
        exportCSV
    );


function exportCSV() {

    if (dataTampil.length === 0) {

        alert(
            "Tidak ada data yang dapat diekspor."
        );

        return;

    }


    let csv =
        "Tanggal,Kategori,Deskripsi,Nominal\n";


    dataTampil.forEach(item => {

        const tanggal =
            item.tanggal || "";


        const kategori =
            item.kategori || "";


        const deskripsi =
            (item.deskripsi || "")
                .replace(/"/g, '""');


        const nominal =
            item.nominal || 0;


        csv +=
            `"${tanggal}",` +
            `"${kategori}",` +
            `"${deskripsi}",` +
            `"${nominal}"\n`;

    });


    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href = url;


    link.download =
        "moneytrack-transaksi.csv";


    document
        .body
        .appendChild(link);


    link.click();


    document
        .body
        .removeChild(link);


    URL.revokeObjectURL(url);

}


/* =========================================
   DARK MODE
========================================= */

document
    .getElementById(
        "darkBtn"
    )
    .addEventListener(
        "click",
        function () {

            document
                .body
                .classList
                .toggle("dark");


            const isDark =
                document
                    .body
                    .classList
                    .contains("dark");


            this.innerText =
                isDark
                    ? "☀️ Light Mode"
                    : "🌙 Dark Mode";

        }
    );


/* =========================================
   API KURS USD → IDR
========================================= */

async function getKurs() {

    const element =
        document.getElementById(
            "kurs"
        );


    try {

        const response =
            await fetch(
                "https://open.er-api.com/v6/latest/USD"
            );


        if (!response.ok) {

            throw new Error(
                "Gagal mengambil kurs"
            );

        }


        const data =
            await response.json();


        const nilaiKurs =
            Number(
                data.rates.IDR
            );


        element.innerText =
            "Rp " +
            nilaiKurs.toLocaleString(
                "id-ID"
            );


    } catch (error) {

        console.error(
            "KURS ERROR:",
            error
        );


        element.innerText =
            "Tidak tersedia";

    }

}


/* =========================================
   CHART
========================================= */

function updateChart(data) {

    const canvas =
        document.getElementById(
            "myChart"
        );


    if (!canvas) {

        return;

    }


    const kategoriData = {};


    data.forEach(item => {

        const kategori =
            item.kategori;


        if (!kategoriData[kategori]) {

            kategoriData[kategori] = 0;

        }


        kategoriData[kategori] +=
            Number(item.nominal) || 0;

    });


    const labels =
        Object.keys(
            kategoriData
        );


    const values =
        Object.values(
            kategoriData
        );


    /* Hapus chart lama */

    if (chartInstance) {

        chartInstance.destroy();

    }


    /* Buat chart baru */

    chartInstance =
        new Chart(
            canvas,
            {

                type: "bar",


                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Pengeluaran",

                            data: values,

                            borderWidth: 1,

                            borderRadius: 8

                        }

                    ]

                },


                options: {

                    responsive: true,

                    maintainAspectRatio: false,


                    plugins: {

                        legend: {

                            display: true

                        }

                    },


                    scales: {

                        y: {

                            beginAtZero: true,


                            ticks: {

                                callback:
                                    function(value) {

                                        return (
                                            "Rp " +
                                            Number(value)
                                                .toLocaleString(
                                                    "id-ID"
                                                )
                                        );

                                    }

                            }

                        }

                    }

                }

            }
        );

}