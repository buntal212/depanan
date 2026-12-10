<template>
  <div class="row full-width justify-center q-pt-md q-pb-md">
    <template v-if="store.items">
      <div class="col-12 text-center q-pb-md">
        <div class="text-bold">LAPORAN LABA RUGI</div>
        <div class="text-bold">
          Periode {{ monthOnly(store.params.bulan) }} {{ store.params.tahun }}
        </div>
      </div>
      <q-markup-table class="" style="width: 50%" wrap-cells>
        <thead></thead>

        <tbody>
          <tr class="bg-yellow-9">
            <td class="text-bold">Pendapatan dari Penjualan</td>
            <td class="text-bold text-right">Jumlah (Rp)</td>
          </tr>
          <tr
            v-for="item in store.items?.penjualan"
            :key="item.akun"
            class="cursor-pointer"
            title="Klik dua kali untuk melihat rincian transaksi"
            @dblclick="bukaRincian('penjualan')"
          >
            <td>
              <div class="row q-pl-sm">- {{ item.keterangan }}</div>
            </td>
            <td class="text-right">{{ formattanpaRp(item.total) }}</td>
          </tr>
          <tr
            class="cursor-pointer"
            title="Klik dua kali untuk melihat rincian transaksi"
            @dblclick="bukaRincian('hpp')"
          >
            <td>
              <div class="row q-pl-sm">- Harga Pokok Penjualan</div>
            </td>
            <td class="text-right">({{ formattanpaRp(store.items?.hpp) }})</td>
          </tr>
          <tr
            class="bg-grey-9 cursor-pointer"
            title="Klik dua kali untuk melihat perhitungan laba kotor"
            @dblclick="bukaRincian('laba_kotor')"
          >
            <td class="text-bold text-center">Laba Kotor</td>
            <td class="text-bold text-right">{{
              formattanpaRp(store.items?.laba_kotor)
            }}</td>
          </tr>
          <tr class="bg-yellow-9">
            <td class="text-bold">Beban Operasioanl</td>
            <td class="text-bold text-right">Jumlah (Rp)</td>
          </tr>
          <tr
            v-for="item in store.items?.beban"
            :key="item.akun"
            class="cursor-pointer"
            title="Klik dua kali untuk melihat rincian transaksi"
            @dblclick="bukaRincian('beban')"
          >
            <td>
              <div class="row q-pl-sm">- {{ item.keterangan }}</div>
            </td>
            <td class="text-right">({{ formattanpaRp(item.total) }})</td>
          </tr>
          <tr class="bg-grey-9">
            <td class="text-bold text-center">Laba Bersih</td>
            <td class="text-bold text-right">
              {{ formattanpaRp(store.items?.laba_operasional) }}
            </td>
          </tr>
          <!-- <tr class="">
            <td class="text-bold">Laba Bersih</td>
            <td class="text-bold text-right">{{ formattanpaRp(store.items?.laba_operasional) }}</td>
          </tr> -->
        </tbody>
      </q-markup-table>
    </template>
    <q-dialog v-model="store.dialogRincian">
      <q-card style="width: 900px; max-width: 95vw">
        <q-card-section class="row items-center q-pb-sm">
          <div class="text-h6">{{ store.rincian.judul }}</div>
          <q-space />
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-pa-none">
          <q-linear-progress v-if="store.loadingRincian" indeterminate color="primary" />
          <q-table
            flat
            dense
            :rows="store.rincian.rows"
            :columns="kolomRincian"
            row-key="nomor"
            :pagination="{ rowsPerPage: 15 }"
            no-data-label="Tidak ada transaksi pada periode ini"
          >
            <template #body-cell-nominal="props">
              <q-td :props="props" class="text-right" :class="{ 'text-negative': Number(props.value) < 0 }">
                {{ formatNominal(props.value) }}
              </q-td>
            </template>
          </q-table>
        </q-card-section>
        <q-separator />
        <q-card-section class="row justify-end text-weight-bold">
          Total: {{ formatNominal(store.rincian.total) }}
        </q-card-section>
      </q-card>
    </q-dialog>
    <!-- <template v-else-if="store.items.length === 0">
      <div class="row justify-center">
        Data Belum Ada, Silahkan Sesuaikan Parameter Terlebih Dahulu
      </div>
    </template> -->
  </div>
</template>
<script setup>
// import { formattanpaRp } from 'src/modules/utils'
import { formattanpaRp, humanDate, monthOnly } from 'src/modules/utils'
import { useLaporanLabaRugi } from 'src/stores/admin/laporan/labarugi/storedata'

const store = useLaporanLabaRugi()
const kolomRincian = [
  { name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left', format: value => (value ? humanDate(value) : '-') },
  { name: 'sumber', label: 'Sumber', field: 'sumber', align: 'left' },
  { name: 'nomor', label: 'Nomor', field: 'nomor', align: 'left' },
  { name: 'keterangan', label: 'Keterangan', field: 'keterangan', align: 'left' },
  { name: 'nominal', label: 'Nominal (Rp)', field: 'nominal', align: 'right' }
]

function bukaRincian(jenis) {
  if (jenis === 'laba_kotor') {
    store.bukaRincianLabaKotor()
    return
  }

  store.getRincian(jenis)
}

function formatNominal(nilai) {
  const nominal = Number(nilai || 0)
  const nilaiTampil = formattanpaRp(Math.abs(nominal))
  return nominal < 0 ? `(${nilaiTampil})` : nilaiTampil
}

// function totalPenerimaan() {
//   const total = store.items.map((x) => parseFloat(x.total)).reduce((a, b) => a + b, 0)
//   return total
// }
</script>
<style scoped>
@media print {
  .q-markup-table table {
    border: 1px solid #000 !important;
    border-collapse: collapse !important;
  }
  .q-markup-table th,
  .q-markup-table td {
    border: 1px solid #000 !important;
    padding: 8px !important;
    text-decoration-color: #000 !important;
    color: black !important;
  }
  #printMe {
    margin: 10px;
    padding: 10px;
  }
  body * {
    visibility: visible;
  }
  #printMe,
  #printMe * {
    visibility: visible;
  }
}
</style>
