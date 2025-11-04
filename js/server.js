const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Configuración de SQL Server
const config = {
    user: 'usr_carrito',
    password: 'mago',
    server: 'LAPTOP-JGSIJDGR\\SQLEXPRESS', // nombre exacto del servidor SQL
    database: 'TIENDA',
    options: {
        encrypt: false,
        trustServerCertificate: true
    },
};

// Ruta para obtener productos
app.get('/api/productos', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT * FROM Productos');
        res.json(result.recordset);
    } catch (err) {
        console.error('Error al obtener productos:', err);
        res.status(500).send('Error al conectar con la base de datos');
    }
});

// Ruta para registrar usuario
app.post('/api/registrar', async (req, res) => {
    const { nombre, cedula, correo, celular, ciudad } = req.body;

    try {
        const pool = await sql.connect(config);

        // Verificar si el correo ya existe
        const checkUser = await pool.request()
            .input('correo', sql.NVarChar, correo)
            .query('SELECT * FROM USUARIO WHERE Correo = @correo');

        if (checkUser.recordset.length > 0) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado.' });
        }

        // Insertar nuevo usuario
        await pool.request()
            .input('nombre', sql.NVarChar, nombre)
            .input('cedula', sql.NVarChar, cedula)
            .input('correo', sql.NVarChar, correo)
            .input('celular', sql.NVarChar, celular)
            .input('ciudad', sql.NVarChar, ciudad)
            .query(`
                INSERT INTO USUARIO (Nombre, Cedula, Correo, Celular, Ciudad)
                VALUES (@nombre, @cedula, @correo, @celular, @ciudad)
            `);

        res.json({ mensaje: 'Usuario registrado exitosamente.' });
    } catch (err) {
        console.error('Error al registrar:', err);
        res.status(500).json({ mensaje: 'Error en el servidor al registrar el usuario.' });
    }
});

// Ruta para iniciar sesión
app.post('/api/login', async (req, res) => {
    const { correo, celular } = req.body;

    try {
        const pool = await sql.connect(config);

        const result = await pool.request()
            .input('correo', sql.NVarChar, correo)
            .input('celular', sql.NVarChar, celular)
            .query(`SELECT * FROM USUARIO WHERE Correo = @correo AND Celular = @celular`);

        if (result.recordset.length === 0) {
            return res.status(401).json({ mensaje: 'Correo o celular incorrectos.' });
        }

        const usuario = result.recordset[0];
        res.json({
            mensaje: 'Inicio de sesión exitoso.',
            usuario: {
                nombre: usuario.Nombre,
                correo: usuario.Correo,
                celular: usuario.Celular // << NECESARIO para /api/usuario
            }
        });        

    } catch (err) {
        console.error('Error en login:', err);
        res.status(500).json({ mensaje: 'Error de conexión con la base de datos.' });
    }
});


//Muestra informacion usuario:

app.post('/api/usuario', async (req, res) => {
    const { correo, celular } = req.body;

    if (!correo || !celular) {
        return res.status(400).json({ mensaje: "Faltan datos de autenticación" });
    }

    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('correo', sql.VarChar, correo)
            .input('celular', sql.VarChar, celular)
            .query(`
                SELECT Nombre as nombre, Correo as correo, Cedula as cedula, Celular as celular, Ciudad as ciudad
                FROM USUARIO
                WHERE Correo = @correo AND Celular = @celular
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }

        res.json({ usuario: result.recordset[0] });
    } catch (error) {
        console.error("Error al obtener usuario:", error);
        res.status(500).json({ mensaje: "Error al obtener usuario" });
    }
});

// Obtener productos
app.get('/api/productos', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT ID, Nombre, Precio, Cantidad, ImagenURL FROM Productos');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ mensaje: 'Error al obtener productos' });
    }
});

// Añadir producto
app.post('/api/productos', async (req, res) => {
    const { nombre, precio, cantidad, imagenURL } = req.body;
    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input('nombre', sql.NVarChar, nombre)
            .input('precio', sql.Decimal(10, 2), precio)
            .input('cantidad', sql.Int, cantidad)
            .input('imagenURL', sql.NVarChar, imagenURL)
            .query(`
                INSERT INTO Productos (Nombre, Precio, Cantidad, ImagenURL)
                VALUES (@nombre, @precio, @cantidad, @imagenURL)
            `);
        res.json({ mensaje: 'Producto agregado correctamente' });
    } catch (err) {
        res.status(500).json({ mensaje: 'Error al agregar producto' });
    }
});

// Editar producto
app.put('/api/productos/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre, precio, cantidad } = req.body;
    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input('id', sql.Int, id)
            .input('nombre', sql.NVarChar, nombre)
            .input('precio', sql.Decimal(10, 2), precio)
            .input('cantidad', sql.Int, cantidad)
            .query(`
                UPDATE Productos
                SET Nombre = @nombre, Precio = @precio, Cantidad = @cantidad
                WHERE ID = @id
            `);
        res.json({ mensaje: 'Producto actualizado correctamente' });
    } catch (err) {
        res.status(500).json({ mensaje: 'Error al actualizar producto' });
    }
});
const fs = require('fs');
const path = require('path');

app.get('/api/imagenes', (req, res) => {
    const rutaImg = path.join(__dirname, '..', 'img');

    fs.readdir(rutaImg, (err, archivos) => {
        if (err) {
            console.error("Error al leer carpeta img:", err);
            return res.status(500).json({ mensaje: "No se pudo leer la carpeta img" });
        }

        const imagenes = archivos.filter(archivo =>
            archivo.match(/\.(jpg|jpeg|png|gif)$/i)
        );

        res.json(imagenes);
    });
});
//ruta de imagenes
app.use('/img', express.static(path.join(__dirname, '..', 'img')));
//ruta para consultar productos, se usa en tienda
app.get('/api/productos', async (req, res) => {
    const pool = await sql.connect(config);
    const result = await pool.request().query("SELECT * FROM Productos");
    res.json(result.recordset);
  });
  
  app.post("/api/factura", async (req, res) => {
    const { correo, celular, carrito } = req.body;
  
    if (!correo || !celular || !Array.isArray(carrito) || carrito.length === 0) {
      return res.status(400).json({ mensaje: "Datos incompletos." });
    }
  
    try {
      const pool = await sql.connect(config);
  
      // Obtener datos del usuario por correo y celular
      const usuarioResult = await pool.request()
        .input("correo", sql.NVarChar, correo)
        .input("celular", sql.NVarChar, celular)
        .query(`SELECT ID, Cedula FROM USUARIO WHERE Correo = @correo AND Celular = @celular`);
  
      if (usuarioResult.recordset.length === 0) {
        return res.status(404).json({ mensaje: "Usuario no encontrado." });
      }
  
      const usuario = usuarioResult.recordset[0];
  
      const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  
      // Insertar factura
      // Insertar factura y obtener el ID generado
const insertFactura = await pool.request()
.input("idUsuario", sql.Int, usuario.ID)
.input("cedula", sql.NVarChar, usuario.Cedula)
.input("total", sql.Decimal(10, 2), total)
.query(`
  INSERT INTO Factura (ID_Usuario, Cedula, Total, Fecha)
  OUTPUT INSERTED.ID
  VALUES (@idUsuario, @cedula, @total, GETDATE())
`);

const facturaID = insertFactura.recordset[0].ID;

      // Actualizar cantidades en Productos
      for (const item of carrito) {
        await pool.request()
          .input("nombre", sql.NVarChar, item.nombre)
          .input("cantidad", sql.Int, item.cantidad)
          .query(`UPDATE Productos SET Cantidad = Cantidad - @cantidad WHERE Nombre = @nombre`);
      }
  
      res.json({ mensaje: "Factura registrada con éxito.", facturaID });

    } catch (err) {
      console.error("Error al registrar factura:", err);
      res.status(500).json({ mensaje: "Error del servidor al registrar la factura." });
    }
  });
  


// Iniciar servidor
app.listen(3000, () => {
    console.log('Servidor escuchando en http://localhost:3000');
});


