export class CarritoStorage {
    constructor(key = "cart") {
        this.key = key;
    }

    /**
     * Guarda el carrito codificándolo en Base64
     */
    setCarrito(carrito) {
        const jsonString = JSON.stringify(carrito);
        localStorage.setItem(this.key, btoa(jsonString));
    }

    /**
     * Obtiene y decodifica el carrito desde Base64
     */
    getCarrito() {
        let carrito = localStorage.getItem(this.key);
        if (!carrito) return [];
        try {
            let jsonString = atob(carrito);
            return JSON.parse(jsonString);
        } catch (e) {
            console.error("Error al decodificar el carrito:", e);
            return [];
        }
    }
}

export const storage = new CarritoStorage();