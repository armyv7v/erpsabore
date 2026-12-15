import { test, expect } from "@playwright/test";

/**
 * Authenticated module smoke under PLAYWRIGHT_TEST_BYPASS (admin mock).
 * Proves each dashboard route renders without redirecting to login/denied.
 */
const MODULE_ROUTES: Array<{ path: string; heading: RegExp }> = [
  { path: "/", heading: /inicio|dashboard|resumen|erp/i },
  { path: "/pos", heading: /punto de venta|pos/i },
  { path: "/ventas", heading: /ventas/i },
  { path: "/cotizaciones", heading: /cotizaci/i },
  { path: "/inventario", heading: /inventario/i },
  { path: "/catalogo", heading: /cat[aá]logo/i },
  { path: "/reportes", heading: /reportes/i },
  { path: "/proveedores", heading: /proveedores/i },
  { path: "/despachos", heading: /despachos/i },
  { path: "/crm", heading: /crm|clientes/i },
  { path: "/facturacion", heading: /facturaci[oó]n/i },
  { path: "/finanzas/flujo-caja", heading: /flujo de caja/i },
  { path: "/finanzas/conciliacion", heading: /conciliaci[oó]n/i },
  { path: "/finanzas/estado-resultados", heading: /estado de resultados/i },
  { path: "/finanzas/impuestos", heading: /impuestos/i },
  { path: "/empleados", heading: /empleados/i },
  { path: "/rrhh/nomina", heading: /n[oó]mina/i },
  { path: "/rrhh/portal", heading: /portal/i },
  { path: "/sucursales", heading: /sucursales/i },
  { path: "/usuarios", heading: /usuarios/i },
  { path: "/configuracion", heading: /configuraci[oó]n/i },
];

test.describe("Module smoke (admin bypass)", () => {
  for (const route of MODULE_ROUTES) {
    test(`loads ${route.path}`, async ({ page }) => {
      const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
      expect(response, `no response for ${route.path}`).not.toBeNull();
      expect(response!.status(), `${route.path} status`).toBeLessThan(500);
      await expect(page).not.toHaveURL(/\/login|\/acceso-denegado/);
      await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 15000 });
      const body = await page.locator("body").innerText();
      expect(body.length, `${route.path} rendered empty`).toBeGreaterThan(40);
      expect(body, `${route.path} showed a Next error digest`).not.toMatch(
        /Application error|digest:|No se pudieron cargar|TypeError:/i,
      );
    });
  }
});
