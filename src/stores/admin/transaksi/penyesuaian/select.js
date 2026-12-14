import { defineStore, acceptHMRUpdate } from 'pinia'
import { api } from 'src/boot/axios'

export const useSelectStockStore = defineStore('admin-select-stock-store', {
  state: () => ({
    meta: null,
    items: [],
    isError: false,
    loading: false,
    image: '',
    params: {
      q: null,
      page: 0,
      per_page: 15,
    },
    expand: false,
    dialog: false,
  }),
  // persist: true,
  // getters: {
  //   doubleCount: (state) => state.counter * 2
  // },

  actions: {
    setExpand() {
      this.expand = !this.expand
    },
    async getList() {
      // console.log('get master barang page', this.params.page);
      this.params.page = 1
      this.isError = false
      this.loading = true
      const params = {
        params: this.params,
      }
      try {
        const { data } = await api.get('/v1/transaksi/penyesuaian/selectstok', params)
        // console.log('get master barang', data)
        this.meta = data
        this.items = data?.data
        this.loading = false
        // this.items = data
      } catch (error) {
        console.log(error)
        this.isError = true
        this.loading = false
      }
    },

    async loadMore(index, done) {
      if (this.loading || this.meta?.next_page_url === null) {
        done()
        return
      }

      this.isError = false
      this.loading = true
      this.params.page = index
      const params = {
        params: this.params,
      }

      try {
        const { data } = await api.get('/v1/transaksi/penyesuaian/selectstok', params)
        this.meta = data
        this.items.push(...data.data)
        done()
      } catch {
        this.isError = true
        done(true)
      } finally {
        this.loading = false
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSelectStockStore, import.meta.hot))
}
