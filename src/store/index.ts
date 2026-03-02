import { configureStore } from '@reduxjs/toolkit';
import imageReducer from './slices/imageSlice';
import creditsReducer from './slices/creditsSlice';

export const store = configureStore({
    reducer: {
        image: imageReducer,
        credits: creditsReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
