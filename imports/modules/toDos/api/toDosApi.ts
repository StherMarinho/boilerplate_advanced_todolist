// region Imports
import { ProductBase } from '../../../api/productBase';
import { toDosSch, IToDos } from './toDosSch';
// endregion

class ToDosApi extends ProductBase<IToDos> {
    constructor() {
        super('toDos', toDosSch, {
            enableCallMethodObserver: true,
            enableSubscribeObserver: true
        });
    }
}

export const toDosApi = new ToDosApi();