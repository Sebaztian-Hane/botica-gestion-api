export const generarComprobanteJson = ({ empresa, venta }) => {
  const fecha = new Date(venta.created_at);

  const issueDate = fecha.toISOString().split('T')[0];
  const issueTime = fecha.toTimeString().split(' ')[0];

  const mapaTipoDocumento = {
    FACTURA: '01',
    BOLETA: '03',
    LIQUIDACION_COMPRA: '04',
    NOTA_CREDITO: '07',
    NOTA_DEBITO: '08',
    GUIA_REMITENTE: '09'
  };

  const tipoDocSunat = mapaTipoDocumento[venta.tipo_comprobante];
  
  const correlativoFormateado = String(venta.correlativo).padStart(8, '0');

  const numeroComprobante = `${venta.serie}-${correlativoFormateado}`;

  const fileName = `${empresa.ruc}-${tipoDocSunat}-${venta.serie}-${correlativoFormateado}`;
  
  const clienteDoc = venta.clientes?.numero_documento || '00000000';

  const clienteNombre =
    venta.clientes?.numero_documento
      ? `${venta.clientes.nombres || ''} ${venta.clientes.apellidos || ''}`.trim()
      : 'CLIENTES VARIOS';

    const montoLetras = ` ${Number(venta.total).toFixed(2)} SOLES`;

    const invoiceLines = venta.detalle_venta.map((item, index) => {
    const subtotal = Number(item.subtotal);
    const precioUnitario = Number(item.precio_unitario);
    const cantidad = Number(item.cantidad);
    const igvLinea = Number((subtotal * 0.18).toFixed(2));
    const precioConIgv = Number((precioUnitario * 1.18).toFixed(2));

    return {
      "cbc:ID": {
        "_text": index + 1
      },
      "cbc:InvoicedQuantity": {
        "_attributes": {
          "unitCode": "NIU"
        },
        "_text": cantidad
      },
      "cbc:LineExtensionAmount": {
        "_attributes": {
          "currencyID": "PEN"
        },
        "_text": subtotal
      },
      "cac:PricingReference": {
        "cac:AlternativeConditionPrice": {
          "cbc:PriceAmount": {
            "_attributes": {
              "currencyID": "PEN"
            },
            "_text": precioConIgv
          },
          "cbc:PriceTypeCode": {
            "_text": "01"
          }
        }
      },
      "cac:TaxTotal": {
        "cbc:TaxAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": igvLinea
        },
        "cac:TaxSubtotal": [
          {
            "cbc:TaxableAmount": {
              "_attributes": {
                "currencyID": "PEN"
              },
              "_text": subtotal
            },
            "cbc:TaxAmount": {
              "_attributes": {
                "currencyID": "PEN"
              },
              "_text": igvLinea
            },
            "cac:TaxCategory": {
              "cbc:Percent": {
                "_text": 18
              },
              "cbc:TaxExemptionReasonCode": {
                "_text": "10"
              },
              "cac:TaxScheme": {
                "cbc:ID": {
                  "_text": "1000"
                },
                "cbc:Name": {
                  "_text": "IGV"
                },
                "cbc:TaxTypeCode": {
                  "_text": "VAT"
                }
              }
            }
          }
        ]
      },
      "cac:Item": {
        "cbc:Description": {
          "_text": item.productos.nombre_comercial
        },
        "cac:SellersItemIdentification": {
          "cbc:ID": {
            "_text": item.productos.id
          }
        }
      },
      "cac:Price": {
        "cbc:PriceAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": precioUnitario
        }
      }
    };
  });

  return {
    personaId: empresa.persona_id,
    personaToken: empresa.persona_token,
    fileName,
    customerEmail: venta.clientes?.email || undefined,
    documentBody: {
      "cbc:UBLVersionID": {
        "_text": "2.1"
      },
      "cbc:CustomizationID": {
        "_text": "2.0"
      },
      "cbc:ID": {
        "_text": numeroComprobante
      },
      "cbc:IssueDate": {
        "_text": issueDate
      },
      "cbc:IssueTime": {
        "_text": issueTime
      },
      "cbc:InvoiceTypeCode": {
        "_attributes": {
          "listID": "0101"
        },
        "_text": tipoDocSunat
      },
      "cbc:Note": [
        {
          "_text": montoLetras,
          "_attributes": {
            "languageLocaleID": "1000"
          }
        }
      ],
      "cbc:DocumentCurrencyCode": {
        "_text": "PEN"
      },
      "cac:AccountingSupplierParty": {
        "cac:Party": {
          "cac:PartyIdentification": {
            "cbc:ID": {
              "_attributes": {
                "schemeID": "6"
              },
              "_text": empresa.ruc
            }
          },
          "cac:PartyName": {
            "cbc:Name": {
              "_text": empresa.nombre_comercial || empresa.razon_social
            }
          },
          "cac:PartyLegalEntity": {
            "cbc:RegistrationName": {
              "_text": empresa.razon_social
            },
            "cac:RegistrationAddress": {
              "cbc:AddressTypeCode": {
                "_text": "0000"
              },
              "cac:AddressLine": {
                "cbc:Line": {
                  "_text": empresa.direccion
                }
              }
            }
          }
        }
      },
      "cac:AccountingCustomerParty": {
        "cac:Party": {
          "cac:PartyIdentification": {
            "cbc:ID": {
              "_attributes": {
                "schemeID": "1"
              },
              "_text": clienteDoc
            }
          },
          "cac:PartyLegalEntity": {
            "cbc:RegistrationName": {
              "_text": clienteNombre
            }
          }
        }
      },
      "cac:TaxTotal": {
        "cbc:TaxAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": venta.igv
        },
        "cac:TaxSubtotal": [
          {
            "cbc:TaxableAmount": {
              "_attributes": {
                "currencyID": "PEN"
              },
              "_text": venta.subtotal
            },
            "cbc:TaxAmount": {
              "_attributes": {
                "currencyID": "PEN"
              },
              "_text": venta.igv
            },
            "cac:TaxCategory": {
              "cac:TaxScheme": {
                "cbc:ID": {
                  "_text": "1000"
                },
                "cbc:Name": {
                  "_text": "IGV"
                },
                "cbc:TaxTypeCode": {
                  "_text": "VAT"
                }
              }
            }
          }
        ]
      },
      "cac:LegalMonetaryTotal": {
        "cbc:LineExtensionAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": Number(venta.subtotal)
        },
        "cbc:TaxInclusiveAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": Number(venta.total)
        },
        "cbc:PayableAmount": {
          "_attributes": {
            "currencyID": "PEN"
          },
          "_text": Number(venta.total)
        }
      },
      "cac:InvoiceLine": invoiceLines
    }
  };
};