import { describe, expect, it } from "vitest";
import { createDefaultProductForm } from "../constants/products";
import {
  applyProductGroupChange,
  getContractRole,
  getMeasureVolumeLabel,
  isValidGtin,
  switchContractRole,
  validateAndPrepareAggregates,
  validateAndPrepareArticles,
  validateAndPrepareControllerParams,
  validateAndPrepareProductScalars,
} from "../utils/productValidation";

describe("Product validation rules", () => {
  it("validates 14-digit GTIN starting with 0", () => {
    expect(isValidGtin("04601234567890")).toBe(true);
    expect(isValidGtin("14601234567890")).toBe(false);
    expect(isValidGtin("0460123456789")).toBe(false);
    expect(isValidGtin("0460123456789a")).toBe(false);
  });

  it("auto-fills barcode from GTIN without leading zero when barcode is empty", () => {
    const form = {
      ...createDefaultProductForm(),
      gtin: "04601234567890",
      name: "Молоко",
      barcode: "",
    };
    const { errors, scalarPayload } = validateAndPrepareProductScalars(form, {
      isCreate: true,
    });
    expect(errors).toEqual({});
    expect(scalarPayload.barcode).toBe("4601234567890");
    expect("controller_params" in scalarPayload).toBe(false);
    expect("autoorder_amount" in scalarPayload).toBe(false); // pg === NaN
  });

  it("handles measure_unit weight bounds (kg -> g, 0/empty -> null, U/V -> null, min > max error)", () => {
    const base = {
      ...createDefaultProductForm(),
      gtin: "04601234567890",
      name: "Сыр",
      measure_unit: "W",
      weight_min_kg: "0.25",
      weight_max_kg: "1.5",
    };
    const ok = validateAndPrepareProductScalars(base, { isCreate: true });
    expect(ok.errors).toEqual({});
    expect(ok.scalarPayload.weight_min_g).toBe(250);
    expect(ok.scalarPayload.weight_max_g).toBe(1500);

    const zeroToNull = validateAndPrepareProductScalars(
      { ...base, weight_min_kg: "0", weight_max_kg: "" },
      { isCreate: true },
    );
    expect(zeroToNull.scalarPayload.weight_min_g).toBeNull();
    expect(zeroToNull.scalarPayload.weight_max_g).toBeNull();

    const badOrder = validateAndPrepareProductScalars(
      { ...base, weight_min_kg: "2", weight_max_kg: "1" },
      { isCreate: true },
    );
    expect(badOrder.errors.weight_max_kg).toBeTruthy();

    const unitMode = validateAndPrepareProductScalars(
      { ...base, measure_unit: "U" },
      { isCreate: true },
    );
    expect(unitMode.scalarPayload.weight_min_g).toBeNull();
    expect(unitMode.scalarPayload.weight_max_g).toBeNull();
  });

  it("validates beer volume (liters -> ml, required for beer/nabeer) and mrp scaling", () => {
    expect(getMeasureVolumeLabel("W")).toBe("Вес продукции");
    expect(getMeasureVolumeLabel("V")).toBe("Объём продукции");
    expect(getMeasureVolumeLabel("U")).toBe("Объём/вес");

    const beerMissing = validateAndPrepareProductScalars(
      {
        ...createDefaultProductForm(),
        gtin: "04601234567890",
        name: "Пиво",
        pg: "beer",
        volume_liters: "0",
      },
      { isCreate: true },
    );
    expect(beerMissing.errors.volume_liters).toBeTruthy();

    const beerOk = validateAndPrepareProductScalars(
      {
        ...createDefaultProductForm(),
        gtin: "04601234567890",
        name: "Пиво",
        pg: "beer",
        volume_liters: "0.5",
        mrp_display: "4.5",
      },
      { isCreate: true },
    );
    expect(beerOk.errors).toEqual({});
    expect(beerOk.scalarPayload.beer_volume_ml).toBe(500);
    expect(beerOk.scalarPayload.mrp).toBe(45);

    const tobaccoOk = validateAndPrepareProductScalars(
      {
        ...createDefaultProductForm(),
        gtin: "04601234567890",
        name: "Сигареты",
        pg: "tobacco",
        assortment_number: "12345",
        additional_text: "Текст",
        mrp_display: "185.5",
      },
      { isCreate: true },
    );
    expect(tobaccoOk.errors).toEqual({});
    expect(tobaccoOk.scalarPayload.mrp).toBe(18550);
  });

  it("overwrites vet_control on pg change and enforces required fields for ncp/tobacco/otp", () => {
    let form = createDefaultProductForm();
    form = applyProductGroupChange(form, "milk");
    expect(form.vet_control).toBe(true);
    form = applyProductGroupChange(form, "water");
    expect(form.vet_control).toBe(false);

    const ncpInvalid = validateAndPrepareProductScalars(
      {
        ...form,
        gtin: "04601234567890",
        name: "Шуба",
        pg: "ncp",
        assortment_number: "12a",
        additional_text: "",
      },
      { isCreate: true },
    );
    expect(ncpInvalid.errors.assortment_number).toBeTruthy();
    expect(ncpInvalid.errors.additional_text).toBeTruthy();
  });

  it("manages contract_commissioning INN transfer and nullification", () => {
    expect(getContractRole("", "7701234567")).toBe("producer");
    expect(getContractRole("7701234567", "")).toBe("owner");

    let form = {
      ...createDefaultProductForm(),
      gtin: "04601234567890",
      name: "Товар",
      contract_commissioning: true,
      contract_role: "owner",
      owner_inn: "7701234567",
      producer_inn: "",
    };
    form = switchContractRole(form, "producer");
    expect(form.producer_inn).toBe("7701234567");
    expect(form.owner_inn).toBe("");

    const disabledRes = validateAndPrepareProductScalars(
      { ...form, contract_commissioning: false },
      { isCreate: true },
    );
    expect(disabledRes.scalarPayload.owner_inn).toBeNull();
    expect(disabledRes.scalarPayload.producer_inn).toBeNull();
  });

  it("validates radio variable characteristic bounds and step", () => {
    const badQty = validateAndPrepareProductScalars(
      {
        ...createDefaultProductForm(),
        gtin: "04601234567890",
        name: "Резистор",
        pg: "radio",
        variable_char_type: "QUANTITY",
        variable_char_min: "10",
        variable_char_max: "10",
      },
      { isCreate: true },
    );
    expect(badQty.errors.variable_char_max).toBeTruthy();

    const goodWeight = validateAndPrepareProductScalars(
      {
        ...createDefaultProductForm(),
        gtin: "04601234567890",
        name: "Кабель",
        pg: "radio",
        variable_char_type: "WEIGHT",
        variable_char_min: "0.00001",
        variable_char_max: "0.00002",
      },
      { isCreate: true },
    );
    expect(goodWeight.errors).toEqual({});
  });

  it("validates aggregate print_only + plain_template_id and excludes extra fields", () => {
    const bad = validateAndPrepareAggregates(
      [
        {
          _localKey: "a1",
          id: null,
          level: 1,
          name: "Короб",
          size: 10,
          print_only: true,
          plain_template_id: null,
        },
      ],
      "04601234567890",
    );
    expect(bad.errors.length).toBe(1);

    const ok = validateAndPrepareAggregates(
      [
        {
          _localKey: "a1",
          id: null,
          level: 1,
          name: "Короб",
          short_name: "Кор",
          size: 10,
          print_only: true,
          plain_template_id: 5,
          archived: false,
          generator_type: 2,
        },
      ],
      "04601234567890",
    );
    expect(ok.errors).toEqual([]);
    expect("archived" in ok.items[0].payload).toBe(false);
    expect("generator_type" in ok.items[0].payload).toBe(false);
  });

  it("validates controller_params uniqueness per aggregate level and filters deleted aggregates", () => {
    const aggrs = [
      { _localKey: "a1", id: 10, level: 1, name: "Короб" },
      { _localKey: "a2", id: 11, level: 2, name: "Паллета" },
    ];
    const dupRes = validateAndPrepareControllerParams(
      [
        { _localKey: "c1", id: null, node_id: 10, _nodeLocalKey: "a1", node_name: "Короб", address_type: "register", address: 100, value: 1 },
        { _localKey: "c2", id: 55, node_id: 10, _nodeLocalKey: "a1", node_name: "Короб", address_type: "register", address: 100, value: 2 },
      ],
      aggrs,
      [],
    );
    expect(dupRes.errors.length).toBe(1);

    const diffLevelOk = validateAndPrepareControllerParams(
      [
        { _localKey: "c1", id: null, node_id: 10, _nodeLocalKey: "a1", node_name: "Короб", address_type: "register", address: 100, value: 1 },
        { _localKey: "c2", id: 55, node_id: 11, _nodeLocalKey: "a2", node_name: "Паллета", address_type: "register", address: 100, value: 2 },
        { _localKey: "c3", id: 56, node_id: 99, _nodeLocalKey: "", node_name: "Удалён", address_type: "coil", address: 1, value: 1 },
      ],
      aggrs,
      [99],
    );
    expect(diffLevelOk.errors).toEqual([]);
    expect(diffLevelOk.payloadItems).toHaveLength(2);
    expect("id" in diffLevelOk.payloadItems[0]).toBe(false);
    expect(diffLevelOk.payloadItems[1].id).toBe(55);
  });

  it("sends only enabled overrides and omits active/archived in articles", () => {
    const { errors, items } = validateAndPrepareArticles([
      {
        id: null,
        code: "ART-1",
        name: "Вариант 1",
        enabledOverrides: {
          name: true,
          short_name: false,
          beer_volume_ml: true,
        },
        overrideValues: {
          name: "Новое имя",
          short_name: "Не должно уйти",
          beer_volume_ml: 330,
        },
      },
    ]);
    expect(errors).toEqual([]);
    expect(items[0].payload).toEqual({
      code: "ART-1",
      name: "Вариант 1",
      overrides: {
        name: "Новое имя",
        beer_volume_ml: 330,
      },
    });
    expect("active" in items[0].payload).toBe(false);
    expect("archived" in items[0].payload).toBe(false);
  });
});
