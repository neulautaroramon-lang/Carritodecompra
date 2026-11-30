"""Prueba sin escrituras reales en Firebase.
Requiere Python y Playwright. Servir la carpeta con python -m http.server 8091
Ejecutar: python tests/comprobar_dom.py
"""
import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = 'http://localhost:8091'
PRODUCTS = [dict(id='1',codigo=1,nombre='Iniciación <img src=x onerror="window.inyectado=true">',categoria='Infantil',descripcion='<script>window.inyectado=true</script>',imagen='img/iniciacion.jpg',precio=23000,stock=2),dict(id='2',codigo=2,nombre='Técnica Individual',categoria='Técnica',descripcion='Entrenamiento técnico',imagen='img/tecnica.jpg',precio=15000,stock=3)]
SDK = '''
export const getFirestore = () => ({});
export const collection = (db, name) => ({name});
export const doc = (...args) => ({id:args[2] ?? "compra-test"});
export const getDocs = async () => {
 const products = JSON.parse(localStorage.getItem("testProductos"));
 if (localStorage.getItem("testError")) throw new Error("Fallo de prueba");
 return {docs:products.map(p => ({id:p.id,data:()=>p}))};
};
export const runTransaction = async (db, handler) => {
 const products = JSON.parse(localStorage.getItem("testProductos"));
 const updates = []; let purchase;
 await handler({
  get:async ref => ({exists:()=>products.some(p=>p.id===ref.id),data:()=>products.find(p=>p.id===ref.id)}),
  update:(ref,data)=>updates.push({ref,data}),
  set:(ref,data)=>{purchase=data;}
 });
 localStorage.setItem("testTransaccion",JSON.stringify({updates,purchase}));
};
'''

async def main():
 for file in (ROOT/'js').glob('*.js'):
  assert 'inner'+'HTML' not in file.read_text(), file
 async with async_playwright() as p:
  browser = await p.chromium.launch(headless=True)
  context = await browser.new_context()
  await context.route('https://www.gstatic.com/firebasejs/**/firebase-app.js',lambda r:r.fulfill(content_type='text/javascript',body='export const initializeApp = () => ({});'))
  await context.route('https://www.gstatic.com/firebasejs/**/firebase-firestore.js',lambda r:r.fulfill(content_type='text/javascript',body=SDK))
  page = await context.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(URL+'/contacto.html')
  await page.evaluate('(p)=>localStorage.setItem("testProductos",JSON.stringify(p))',PRODUCTS)
  await page.goto(URL+'/index.html')
  await page.locator('.card').first.wait_for()
  assert await page.locator('.card').count() == 2
  assert await page.locator('.card h2').first.inner_text() == PRODUCTS[0]['nombre']
  assert await page.locator('.card h2 img').count() == 0
  await page.get_by_role('button',name='Ver detalle').first.click()
  await page.get_by_role('button',name='Sumar',exact=True).click()
  await page.get_by_role('button',name='Sumar',exact=True).click()
  await page.get_by_role('button',name='Sumar',exact=True).click()
  assert await page.locator('#contador').inner_text() == '2'
  assert await page.locator('#subtotal').inner_text() == 'Subtotal: $ 46.000'
  assert await page.locator('#boxdetalle h2 img').count() == 0
  await page.get_by_role('button',name='Agregar al carrito').click()
  await page.wait_for_url('**/carrito.html')
  assert await page.locator('#totalapagar').inner_text() == '$ 46.000'
  assert await page.locator('#contadorcarrito').inner_text() == '2'
  await page.reload()
  assert await page.locator('#cantidadtotal').inner_text() == '2'
  await page.get_by_role('button',name='Finalizar compra').click()
  await page.locator('#modalexito').wait_for(state='visible')
  assert await page.locator('#modaltotal').inner_text() == '$ 46.000'
  transaction=await page.evaluate('JSON.parse(localStorage.getItem("testTransaccion"))')
  assert transaction['updates'][0]['data']['stock'] == 0
  assert transaction['purchase']['total'] == 46000
  await page.screenshot(path='/tmp/browser/carrito/exito.png')
  await page.get_by_role('link',name='Ver historial').click()
  assert await page.locator('.compra li span').first.inner_text() == '2 × '+PRODUCTS[0]['nombre']
  assert await page.locator('.compra img').count() == 0
  assert await page.evaluate('window.inyectado === undefined')
  await page.screenshot(path='/tmp/browser/carrito/historial.png')
  # Eliminar después de confirmar y recalcular.
  await page.evaluate('(p)=>localStorage.setItem("carrito",JSON.stringify([{...p,cantidad:1,precio_unitario:23000,precio:23000}]))',PRODUCTS[0])
  await page.goto(URL+'/carrito.html')
  page.once('dialog',lambda d:d.dismiss())
  await page.get_by_role('button',name='Eliminar '+PRODUCTS[0]['nombre'],exact=True).click()
  assert await page.locator('#cantidadtotal').inner_text() == '1'
  page.once('dialog',lambda d:d.accept())
  await page.get_by_role('button',name='Eliminar '+PRODUCTS[0]['nombre'],exact=True).click()
  assert await page.locator('#cantidadtotal').inner_text() == '0'
  assert await page.get_by_role('button',name='Finalizar compra').is_disabled()
  # Stock insuficiente: no vacía ni registra una compra.
  await page.evaluate('(p)=>{localStorage.setItem("carrito",JSON.stringify([{...p,cantidad:3,precio_unitario:23000,precio:69000}]));localStorage.removeItem("testTransaccion");}',PRODUCTS[0])
  await page.reload()
  await page.get_by_role('button',name='Finalizar compra').click()
  await page.get_by_text('No hay vacantes suficientes',exact=False).wait_for()
  assert await page.locator('#cantidadtotal').inner_text() == '3'
  assert await page.evaluate('localStorage.getItem("testTransaccion") === null')
  # Estados vacíos y error de consulta.
  await page.evaluate('localStorage.clear();localStorage.setItem("testProductos","[]")')
  await page.goto(URL+'/index.html')
  await page.get_by_role('link',name='subir-productos.html',exact=True).wait_for()
  await page.goto(URL+'/detalles.html')
  await page.get_by_role('link',name='Volver al inicio').wait_for()
  await page.goto(URL+'/historial.html')
  await page.get_by_text('Todavía no hiciste ninguna compra.').wait_for()
  await page.evaluate('localStorage.setItem("testError","true")')
  await page.goto(URL+'/index.html')
  await page.get_by_text('No se pudieron cargar los programas. Revisá la configuración de Firebase.').wait_for()
  assert not errors,errors
  await context.close()
  # Comprueba el catálogo móvil con los mismos datos, sin cambiar el diseño.
  mobile = await browser.new_context(viewport={'width':390,'height':844})
  await mobile.route('https://www.gstatic.com/firebasejs/**/firebase-app.js',lambda r:r.fulfill(content_type='text/javascript',body='export const initializeApp = () => ({});'))
  await mobile.route('https://www.gstatic.com/firebasejs/**/firebase-firestore.js',lambda r:r.fulfill(content_type='text/javascript',body=SDK))
  page = await mobile.new_page()
  await page.goto(URL+'/contacto.html')
  await page.evaluate('(p)=>localStorage.setItem("testProductos",JSON.stringify(p))',PRODUCTS)
  await page.goto(URL+'/index.html')
  await page.locator('.card').first.wait_for()
  await page.screenshot(path='/tmp/browser/carrito/movil.png')
  await page.get_by_role('button',name='Ver detalle').first.click()
  await page.get_by_role('button',name='Sumar',exact=True).click()
  await page.screenshot(path='/tmp/browser/carrito/detalle-movil.png')
  await browser.close()
 print('OK: sin innerHTML; catálogo, detalle, cantidades, carrito, persistencia, eliminación, totales, éxito, historial, stock insuficiente y texto no interpretado como HTML. Firebase simulado: no se escribieron datos reales.')

asyncio.run(main())
