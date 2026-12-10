import { defineStore, acceptHMRUpdate } from 'pinia'

import { api } from 'src/boot/axios'
import { date } from 'quasar'

export const useLaporanLabaRugi = defineStore('laporan-labarugi-store', {
  state: () => ({
    params: {
      q: null,
      page: 0,
      per_page: 15,
      tahun: date.formatDate(Date.now(), 'YYYY'),
      bulan: date.formatDate(Date.now(), 'MM')
    },
    dateDisplay: {
      from: date.formatDate(Date.now(), 'DD MMMM YYYY'),
      to: date.formatDate(Date.now(), 'DD MMMM YYYY')
    },
    bulans: [
      { nama: 'Januari', value: '01' },
      { nama: 'Februari', value: '02' },
      { nama: 'Maret', value: '03' },
      { nama: 'April', value: '04' },
      { nama: 'Mei', value: '05' },
      { nama: 'Juni', value: '06' },
      { nama: 'Juli', value: '07' },
      { nama: 'Agustus', value: '08' },
      { nama: 'September', value: '09' },
      { nama: 'Oktober', value: '10' },
      { nama: 'November', value: '11' },
      { nama: 'Desember', value: '12' }
    ],
    tahuns: [],
    loading: false,
    loadingRincian: false,
    dialogCetak: false,
    dialogRincian: false,
    rincian: {
      judul: '',
      rows: [],
      total: 0
    },

    items: []
  }),

  actions: {
    generateTahuns() {
      const tahunSekarang = parseInt(date.formatDate(Date.now(), 'YYYY'))
      this.tahuns = []
      for (let i = tahunSekarang - 3; i <= tahunSekarang + 3; i++) {
        this.tahuns.push({ value: i.toString() })
      }
    },
    initReset(data) {
      if (data) {
        return new Promise(resolve => {
          for (const key in this.params) {
            // console.log(`${key}: ${this.form[key]}`);
            // console.log(`${key}`);
            this.params[key] = data[key]
          }
          console.log(this.params)

          resolve()
        })
      } else {
        for (const key in this.params) {
          // console.log(`${key}: ${this.form[key]}`);
          this.params[key] = null
        }
      }
    },

    async getdata() {
      this.loading = true
      const params = {
        params: this.params
      }
      // console.log('params', params)
      return new Promise((resolve, reject) => {
        api
          .get('/v1/laporan/labarugi/getlabarugi', params)
          .then(({ data }) => {
            console.log('getdata', data)
            this.items = data
            this.loading = false
            resolve(data)
          })
          .catch(err => {
            this.loading = false
            reject(err)
          })
      })
    },

    async getRincian(jenis) {
      this.loadingRincian = true
      this.dialogRincian = true
      this.rincian = {
        judul: 'Memuat rincian...',
        rows: [],
        total: 0
      }

      try {
        const { data } = await api.get('/v1/laporan/labarugi/getrincian', {
          params: {
            tahun: this.params.tahun,
            bulan: this.params.bulan,
            jenis
          }
        })
        this.rincian = data
        return data
      } finally {
        this.loadingRincian = false
      }
    },

    bukaRincianLabaKotor() {
      const data = this.items || {}
      const penjualanBersih = Number(data.total_penjualan || 0)
      const hpp = Number(data.hpp || 0)

      this.rincian = {
        judul: 'Perhitungan Laba Kotor',
        rows: [
          {
            tanggal: null,
            sumber: 'Pendapatan',
            nomor: '-',
            keterangan: 'Penjualan Bersih',
            nominal: penjualanBersih
          },
          {
            tanggal: null,
            sumber: 'Pengurang Pendapatan',
            nomor: '-',
            keterangan: 'Harga Pokok Penjualan',
            nominal: -hpp
          }
        ],
        total: Number(data.laba_kotor || penjualanBersih - hpp)
      }
      this.dialogRincian = true
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useLaporanLabaRugi, import.meta.hot))
}
