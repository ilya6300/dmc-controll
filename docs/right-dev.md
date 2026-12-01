## 1. Использовать mobx, vite axios, react-router

Примеры:

# axios конструктор

export const req = axios.create({
baseURL: config.url_api,
});

# mobx

import { makeAutoObservable } from "mobx";

class Media {

constructor() {
makeAutoObservable(this);
}

handlerResize = (size) => {
...
};
}
export default new Media();

export const Component = observer(() => {
return ...
},
);

## 2. Любой список должен быть без постраничной пагинации, и должен иметь поле ввода поиска по имени элемента

## 3. api подключения подписаны в config.json api - http://10.76.10.102:8025

## 4. использовать для дизайна @dmc-ui она же tcnm локально C:\Frontend\dmc-ui

## 5. var.css

:root {
--main-blue-1: #2196f3;
--mast-blue: #236192;
--mast-yellow: #f0b323;
--main-gray: #717477ad;
/_ rgb(57 56 56 / 88%); _/
--myGrey: rgb(63 68 73 / 83%);
--main-bl-gr: #366183;
--main-lg-bl: rgb(35 37 40);
--main-green: #4fc3a1;
--modal_grey: rgb(99 99 99 / 81%);
--title_grey: #727272;
--error: #df2727;
/_ Градиенты _/
--main_blu_blk: linear-gradient(var(--mast-blue), var(--main-lg-bl) 50%);
/_ Бордер _/
--lgt-grey-border: 1px solid #0000001f;
}
