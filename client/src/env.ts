const IS_PROD: boolean = import.meta.env.VITE_IS_PROD;
const SERVER_URL: string = import.meta.env.VITE_SERVER_URL;
const SERVER_PATH: string | undefined = import.meta.env.VITE_SERVER_PATH;

export {IS_PROD, SERVER_URL, SERVER_PATH}
