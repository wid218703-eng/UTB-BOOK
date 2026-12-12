import Swal from 'sweetalert2'

const base = Swal.mixin({
  confirmButtonColor: '#1D5C54',
  cancelButtonColor: '#9ca3af',
  background: '#FFFFFF',
  color: '#1F2937',
  buttonsStyling: true,
  customClass: {
    popup: 'rounded-2xl border border-[#E5E0D5] font-sans',
    title: 'font-serif text-aksen',
    confirmButton: 'rounded-full px-6',
    cancelButton: 'rounded-full px-6',
  },
})

const toast = base.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true })

export const ok = (title, text) => base.fire({ icon: 'success', title, text, confirmButtonText: 'Oke', iconColor: '#1D5C54' })
export const info = (title, text) => base.fire({ icon: 'info', title, text, confirmButtonText: 'Oke', iconColor: '#1E56A0' })
export const warn = (title, text) => base.fire({ icon: 'warning', title, text, confirmButtonText: 'Mengerti', iconColor: '#F4B446' })
export const fail = (text, title = 'Gagal') => base.fire({ icon: 'error', title, text, confirmButtonText: 'Tutup', iconColor: '#D94E34' })
export const toastOk = (title) => toast.fire({ icon: 'success', title, iconColor: '#1D5C54' })

/** Dialog konfirmasi: resolve true bila disetujui. */
export const confirmBox = async (title, text, confirmText = 'Ya, lanjutkan') =>
  (
    await base.fire({
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: 'Batal',
      iconColor: '#1D5C54',
      reverseButtons: true,
    })
  ).isConfirmed

export const askNumber = async (title, def = 1) => {
  const r = await base.fire({ title, input: 'number', inputValue: def, inputAttributes: { min: 1, max: 20 }, showCancelButton: true, confirmButtonText: 'Simpan', cancelButtonText: 'Batal' })
  return r.isConfirmed ? Number(r.value) : 0
}
