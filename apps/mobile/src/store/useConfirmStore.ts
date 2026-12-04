import {create} from 'zustand';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  resolve: (confirmed: boolean) => void;
}

interface ConfirmState {
  request: ConfirmRequest | null;
  // megnyit egy megerosito ablakot; a korabban nyitva levot "Mege"-nek vesszuk
  open: (request: ConfirmRequest) => void;
  // lezarja az ablakot, es visszaadja a valaszt a hivonak
  answer: (confirmed: boolean) => void;
}

export const useConfirmStore = create<ConfirmState>()((set, get) => ({
  request: null,
  open: (request) => {
    get().request?.resolve(false);
    set({request});
  },
  answer: (confirmed) => {
    const {request} = get();
    set({request: null});
    request?.resolve(confirmed);
  },
}));
