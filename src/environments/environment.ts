// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  //apiUrl : "http://localhost:3000",
  apiUrl : "https://valala-api-1.onrender.com",
  stripe_secret_key :"pk_test_51SjcMUGudeUuTKH7UN61fbwszbM04aHZqcXmMjksZOVZWJSNcPyJUXOoQHkRYYV1FxpK8kBp4WvJqbB3cLvxxjkg00Eb9jkAxJ",
  paypal_client_Id :"AYtnZwBEwNKv0DW0ySHv-K2fxgPuepO7b0SHU9oYCi6fA0d7V98XaLXlY7nA2XBn4j59TZvPUR_C8-wt",
  paypal_client_prod :"Ab-Witr4ptdeXFx9dnZfbWKUn1HEjs-1F5jbQ15RnGfRoTGtcalFH2neuBvRl7d-XOEPIHqetV-s85RO",
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.