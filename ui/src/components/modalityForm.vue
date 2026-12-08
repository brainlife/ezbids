<template>
    <el-button @click="initForm()">Edit Metadata</el-button>
    <el-dialog
        v-model="showDialog"
        title="Relevant Metadata"
        custom-class="modality-form-dialog"
        width="90%"
        top="5vh"
        :append-to-body="true"
    >
        <div class="modality-form-dialog__scroll">
            <el-form
                ref="form"
                :model="formData"
                label-position="top"
                label-width="500px"
                :inline="true"
                :rules="rules"
            >
                <el-row>
                    <el-col :span="8" class="grid-content required-bg">
                        <!-- // make the label recommended below and show example for boolean types, also try to enforce the types in the form -->
                        <!-- shadow-->
                        <div class="centered-content">
                            <h3>Required</h3>
                        </div>
                        <el-form-item
                            v-for="(item, index) in fields.required"
                            :key="'required' + index"
                            class="editModalityInputItem"
                            :label="`${item.details.display_name} ${item.details.type}`"
                            :prop="item.field"
                        >
                            <template #label>
                                <span>
                                    {{ item.details.display_name }}
                                    <el-tooltip placement="top">
                                        <template #content> {{ item.details.description }}</template>
                                        <!-- show question mark button-->
                                        <font-awesome-icon :icon="['fas', 'info-circle']" />
                                    </el-tooltip>
                                </span>
                            </template>

                            <el-input
                                v-if="inputType(item) == 'input'"
                                v-model="formData[item.field]"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                class="input-fullwidth"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-enum'"
                                v-model="formData[item.field]"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="option in parseOptionsEnum(item?.details?.enum)"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>

                            <el-input
                                v-if="inputType(item) == 'input-number'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="decimal"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                class="input-fullwidth"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-boolean'"
                                v-model="formData[item.field]"
                                class="m-2"
                                placeholder="Select"
                                size="large"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="item in optionsBoolean"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>

                            <!-- if inputType == select-type then show the options in the select box and change the type of the input box to select and add the place holder and add the validation rules -->
                            <div v-if="inputType(item) == 'select-type'">
                                <el-row :gutter="5">
                                    <el-col :span="16">
                                        <el-input
                                            v-if="
                                                formatType(item.details.type) == 'string' ||
                                                formatType(item.details.type) == 'object' ||
                                                formatType(item.details.type) == 'array'
                                            "
                                            v-model="formData[item.field]"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(item.details.type)"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'number'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="decimal"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'integer'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="numeric"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>
                                    </el-col>
                                    <el-col :span="8">
                                        <el-select
                                            v-model="item.details.type"
                                            class="m-2"
                                            placeholder="Select Type"
                                            size="small"
                                            @change="updateDetailsType(item, $event)"
                                        >
                                            <el-option
                                                v-for="typeOption in item.details.anyOf"
                                                :key="typeOption.value"
                                                :label="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                                :value="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                            />
                                        </el-select>
                                    </el-col>
                                </el-row>
                            </div>
                        </el-form-item>
                    </el-col>

                    <el-col :span="8" class="grid-content recommended-bg">
                        <div class="centered-content">
                            <h3>Recommended</h3>
                        </div>
                        <el-form-item
                            v-for="(item, index) in fields.recommended"
                            :key="'recommended' + index"
                            class="editModalityInputItem"
                            :label="`${item.details.display_name}`"
                            :prop="item.field"
                        >
                            <template #label>
                                <span>
                                    {{ item.details.display_name }}
                                    <el-tooltip placement="top">
                                        <template #content> {{ item.details.description }}</template>
                                        <!-- show question mark button-->
                                        <font-awesome-icon :icon="['fas', 'info-circle']" />
                                    </el-tooltip>
                                </span>
                            </template>

                            <el-input
                                v-if="inputType(item) == 'input'"
                                v-model="formData[item.field]"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                class="input-fullwidth"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-enum'"
                                v-model="formData[item.field]"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="option in parseOptionsEnum(item?.details?.enum)"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>

                            <el-input
                                v-if="inputType(item) == 'input-number'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="decimal"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                class="input-fullwidth"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-input
                                v-if="inputType(item) == 'input-integer'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="numeric"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                class="input-fullwidth"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-boolean'"
                                v-model="formData[item.field]"
                                class="m-2"
                                placeholder="Select"
                                size="large"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="item in optionsBoolean"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>

                            <div v-if="inputType(item) == 'select-type'">
                                <el-row :gutter="5">
                                    <el-col :span="16">
                                        <el-input
                                            v-if="
                                                formatType(item.details.type) == 'string' ||
                                                formatType(item.details.type) == 'object' ||
                                                formatType(item.details.type) == 'array'
                                            "
                                            v-model="formData[item.field]"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(item.details.type)"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'number'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="decimal"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'integer'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="numeric"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>
                                    </el-col>
                                    <el-col :span="8">
                                        <el-select
                                            v-model="item.details.type"
                                            class="m-2"
                                            placeholder="Select Type"
                                            size="small"
                                            @change="updateDetailsType(item, $event)"
                                        >
                                            <el-option
                                                v-for="typeOption in item.details.anyOf"
                                                :key="typeOption.value"
                                                :label="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                                :value="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                            />
                                        </el-select>
                                    </el-col>
                                </el-row>
                            </div>
                        </el-form-item>
                    </el-col>

                    <el-col :span="8" class="grid-content optional-bg">
                        <div class="centered-content">
                            <h3>Optional</h3>
                        </div>
                        <el-form-item
                            v-for="(item, index) in fields.optional"
                            :key="'optional' + index"
                            class="editModalityInputItem"
                            :label="`${item.details.display_name}`"
                            :prop="item.field"
                        >
                            <template #label>
                                <span>
                                    {{ item.details.display_name }}
                                    <el-tooltip placement="top">
                                        <template #content> {{ item.details.description }}</template>
                                        <!-- show question mark button-->
                                        <font-awesome-icon :icon="['fas', 'info-circle']" />
                                    </el-tooltip>
                                </span>
                            </template>

                            <el-input
                                v-if="inputType(item) == 'input'"
                                v-model="formData[item.field]"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-enum'"
                                v-model="formData[item.field]"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="option in parseOptionsEnum(item?.details?.enum)"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>

                            <el-input
                                v-if="inputType(item) == 'input-number'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="decimal"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-input
                                v-if="inputType(item) == 'input-integer'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="numeric"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-boolean'"
                                v-model="formData[item.field]"
                                class="m-2"
                                placeholder="Select"
                                size="large"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="item in optionsBoolean"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>

                            <div v-if="inputType(item) == 'select-type'">
                                <el-row :gutter="5">
                                    <el-col :span="16">
                                        <el-input
                                            v-if="
                                                formatType(item.details.type) == 'string' ||
                                                formatType(item.details.type) == 'object' ||
                                                formatType(item.details.type) == 'array'
                                            "
                                            v-model="formData[item.field]"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'number'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="decimal"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'integer'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="numeric"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>
                                    </el-col>
                                    <el-col :span="8">
                                        <el-select
                                            v-model="item.details.type"
                                            class="m-2"
                                            placeholder="Select Type"
                                            size="small"
                                            @change="updateDetailsType(item, $event)"
                                        >
                                            <el-option
                                                v-for="typeOption in item.details.anyOf"
                                                :key="typeOption.value"
                                                :label="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                                :value="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                            />
                                        </el-select>
                                    </el-col>
                                </el-row>
                            </div>
                        </el-form-item>

                        <el-form-item
                            v-for="(item, index) in fields.conditional"
                            :key="'conditional' + index"
                            class="editModalityInputItem"
                            :label="`${item.details.display_name}`"
                            :prop="item.field"
                        >
                            <template #label>
                                <span>
                                    {{ item.details.display_name }}
                                    <el-tooltip placement="top">
                                        <template #content> {{ item.details.description }}</template>
                                        <!-- show question mark button-->
                                        <font-awesome-icon :icon="['fas', 'info-circle']" />
                                    </el-tooltip>
                                </span>
                            </template>
                            <el-input
                                v-if="inputType(item) == 'input'"
                                v-model="formData[item.field]"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @change="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-enum'"
                                v-model="formData[item.field]"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="option in parseOptionsEnum(item?.details?.enum)"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>

                            <el-input
                                v-if="inputType(item) == 'input-number'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="decimal"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-input
                                v-if="inputType(item) == 'input-integer'"
                                v-model="formData[item.field]"
                                type="text"
                                inputmode="numeric"
                                :name="item.field"
                                :placeholder="getPlaceholderByType(item.details.type)"
                                @input="$refs.form.validate()"
                            ></el-input>

                            <el-select
                                v-if="inputType(item) == 'select-boolean'"
                                v-model="formData[item.field]"
                                class="m-2"
                                placeholder="Select"
                                size="large"
                                @change="$refs.form.validate()"
                            >
                                <el-option
                                    v-for="item in optionsBoolean"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>

                            <div v-if="inputType(item) == 'select-type'">
                                <el-row :gutter="5">
                                    <el-col :span="16">
                                        <el-input
                                            v-if="
                                                formatType(item.details.type) == 'string' ||
                                                formatType(item.details.type) == 'object' ||
                                                formatType(item.details.type) == 'array'
                                            "
                                            v-model="formData[item.field]"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'number'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="decimal"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>

                                        <el-input
                                            v-if="formatType(item.details.type) == 'integer'"
                                            v-model="formData[item.field]"
                                            type="text"
                                            inputmode="numeric"
                                            :name="item.field"
                                            :placeholder="getPlaceholderByType(formatType(item.details.type))"
                                            @input="$refs.form.validate()"
                                        ></el-input>
                                    </el-col>
                                    <el-col :span="8">
                                        <el-select
                                            v-model="item.details.type"
                                            class="m-2"
                                            placeholder="Select Type"
                                            size="small"
                                            @change="updateDetailsType(item, $event)"
                                        >
                                            <el-option
                                                v-for="typeOption in item.details.anyOf"
                                                :key="typeOption.value"
                                                :label="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                                :value="
                                                    typeOption.format
                                                        ? `${typeOption.type} (${typeOption.format})`
                                                        : typeOption.type
                                                "
                                            />
                                        </el-select>
                                    </el-col>
                                </el-row>
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>

        <template #footer>
            <span class="dialog-footer">
                <el-button @click="showDialog = false">Cancel</el-button>
                <el-button type="primary" @click="submitForm">Submit</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script lang="ts">
import anatYaml from '../../src/assets/schema/rules/sidecars/anat.yaml';
import funcYaml from '../../src/assets/schema/rules/sidecars/func.yaml';
import fmapYaml from '../../src/assets/schema/rules/sidecars/fmap.yaml';
import dwiYaml from '../../src/assets/schema/rules/sidecars/dwi.yaml';
import megYaml from '../../src/assets/schema/rules/sidecars/meg.yaml';
import metadataInfo from '../../src/assets/schema/rules/sidecars/metadata.yaml';

import { ElMessageBox } from 'element-plus';
import { defineComponent } from 'vue';

export default defineComponent({
    name: 'ModalityForm',
    props: ['ss', 'ezbids'],
    data() {
        return {
            formData: {},
            fields: {
                required: [],
                recommended: [],
                optional: [],
                conditional: [],
            },
            rules: {},
            optionsBoolean: [
                { value: true, label: 'True' },
                { value: false, label: 'False' },
            ],
            showDialog: false,
        };
    },
    methods: {
        submitForm() {
            this.$refs.form.validate((valid: any) => {
                if (!valid) {
                    ElMessageBox.alert('Please fill all the required fields', 'Warning', {
                        confirmButtonText: 'OK',
                        type: 'warning',
                    });
                }
            });
            this.createJSONOutput();
            this.showDialog = false;
            this.$emit('form-submitted', this.ezbids);
        },
        createJSONOutput() {
            this.ezbids.objects.forEach((file: any) => {
                if (file.series_idx === this.ss.series_idx) {
                    //find the item in items with .json
                    file.items.forEach((item: any) => {
                        if (item.name.includes('json') && item.sidecar_json) {
                            //create a item.sidecar to keep the new json with update old values
                            const json = JSON.parse(item.sidecar_json);
                            // only if value is not null, empty string or empty array or undefined
                            for (let [key, value] of Object.entries(this.formData)) {
                                const details = Object.values(this.fields)
                                    .flatMap((fieldArray) => fieldArray)
                                    .find((item: any) => item.field === key)?.details;
                                const type = details.type;
                                if (
                                    value !== null &&
                                    value !== '' &&
                                    value !== undefined &&
                                    !(Array.isArray(value) && value.length === 1 && value[0] === '')
                                ) {
                                    if (type === 'string') value = value.replace(/"/g, ''); // don't let user add unnecessary quotes
                                    if (type === 'number') value = Number(value);
                                    if (type === 'integer') value = Number(value);
                                    if (type === 'boolean') value = Boolean(value);
                                    if (type === 'array') {
                                        value = this.parseArrayValues(value, details);
                                        // Check if the parsed value is still an empty array
                                        if (value.length === 0) continue; // skip to the next iteration
                                    }
                                    if (type === 'object') value = JSON.parse(value, key);
                                    json[key] = value;
                                }
                            }
                            item.sidecar_json = JSON.stringify(json, null, 2);
                        }
                    });
                }
            });
        },
        inputType(item) {
            if (item.details?.anyOf?.length) return 'select-type';
            if (
                (item.details.type === 'string' || item.details.type === 'object' || item.details.type === 'array') &&
                item.details.enum === undefined
            )
                return 'input';
            if (item.details.type === 'number') return 'input-number';
            if (item.details.type === 'integer') return 'input-integer';
            if (item.details.type === 'boolean') return 'select-boolean';
            if (item.details.enum) return 'select-enum';
            return undefined;
        },
        parseArrayValues(value, details) {
            // type of value is stored details.
            // item.details.items.type
            if (details.items.type === 'number') {
                if (value.length > 0)
                    return value
                        .toString()
                        .split(',')
                        .map((item: any) => Number(item));
            }
            return value;
        },
        conditionalLabel(item: any) {
            if (item.level === 'required') return `${item.details.display_name} (${item.condition})`;
            if (item.level === 'recommended') return `${item.details.display_name} (${item.condition})`;
            return `${item.field} (${item.condition})`;
        },
        initForm() {
            const removeEntryByFieldValue = (arr: any[], bad_key: string) =>
                arr.filter((obj: any) => obj.field !== bad_key);
            this.formData = {};
            let type_str = this.ss.type || this.ss._type;
            this.fields = this.getFieldsMetaData(type_str);
            this.rules = this.generateValidationRules(this.fields);

            //set default values for all fields in the form optional, recommended, required, conditional
            for (let field in this.fields) {
                this.fields[field].forEach((item: any) => {
                    this.formData[item.field] = item.details.default_value || undefined;
                });
            }
            //match the pos of type and series.idx inside the ezbids.objects[]
            this.loadInitFormValues();
            /*
                With perf/asl data, when ArterialSpinLabelingType is CASL or PCASL, you can't have the following:
                - PASLType
                - LabelingSlabThickness
                - BolusCutOffFlag
                - BolusCutOffTimingSequence
                - BolusCutOffDelayTime
                - BolusCutOffTechnique
            */
            if (type_str === 'perf/asl' && ['CASL', 'PCASL'].includes(this.formData.ArterialSpinLabelingType)) {
                let bad_keys = [
                    'PASLType',
                    'LabelingSlabThickness',
                    'BolusCutOffFlag',
                    'BolusCutOffTimingSequence',
                    'BolusCutOffDelayTime',
                    'BolusCutOffTechnique',
                ];

                for (let bad_key of bad_keys) {
                    for (let i in this.fields) {
                        this.fields[i] = removeEntryByFieldValue(this.fields[i], bad_key);
                    }

                    if (Object.prototype.hasOwnProperty.call(this.formData, bad_key)) {
                        delete this.formData[bad_key];
                    }
                }
            }
            //Task validate form on load
            this.showDialog = true;
            this.$nextTick(() => {
                this.$refs.form.validate();
            });
        },
        loadInitFormValues() {
            this.ezbids.objects.forEach((file: any) => {
                if (file.series_idx === this.ss.series_idx) {
                    //find the item in items with .json
                    file.items.forEach((item: any) => {
                        if (item.name.includes('json') && item.sidecar_json) {
                            //load the json through sidecar_json
                            const json = JSON.parse(item.sidecar_json);
                            for (const [key, value] of Object.entries(json)) {
                                if (Object.prototype.hasOwnProperty.call(this.formData, key))
                                    this.formData[key] = value;
                            }
                        }
                    });
                }
            });
        },
        getFieldsMetaData(type: string) {
            let fileObject = {};
            if (['perf/asl', 'perf/m0scan'].includes(type)) {
                fileObject = aslYaml;
            } else if (type.startsWith('pet')) {
                fileObject = petYaml;
            } else if (type.startsWith('func')) {
                fileObject = funcYaml;
            } else if (type.startsWith('dwi')) {
                fileObject = dwiYaml;
            } else if (type.startsWith('fmap')) {
                fileObject = fmapYaml;
            } else if (type.startsWith('anat')) {
                fileObject = anatYaml;
            } else if (type.startsWith('meg')) {
                fileObject = megYaml;
            }

            let result = {
                required: [],
                recommended: [],
                optional: [],
                conditional: [],
            };

            for (const [section, data] of Object.entries(fileObject)) {
                const fields = data.fields || {};

                // fields with level 'required' or 'recommended' are included in the list
                for (const [field, metadata] of Object.entries(fields)) {
                    // Skip some metadata fields that are either handled seaprately by ezBIDS, or not worthwhile

                    // ezBIDS handles IntendedFor and TaskName separately, so don't worry about them here
                    if (['IntendedFor', 'TaskName'].includes(field)) {
                        continue;
                    }
                    // for field maps (fmap) sequences, deal with ignoring EchoTime_fmap, EchoTime1, EchoTime2, Units, and TotalReadoutTime in specific instances
                    if (type === 'fmap/epi' && ['EchoTime__fmap', 'EchoTime1', 'EchoTime2', 'Units'].includes(field)) {
                        continue;
                    }
                    if (
                        ['fmap/magnitude1', 'fmap/magnitude2'].includes(type) &&
                        ['EchoTime__fmap', 'EchoTime1', 'EchoTime2', 'Units', 'TotalReadoutTime'].includes(field)
                    ) {
                        continue;
                    }
                    if (type === 'fmap/phasediff' && ['EchoTime__fmap', 'Units', 'TotalReadoutTime'].includes(field)) {
                        continue;
                    }
                    if (
                        ['fmap/phase1', 'fmap/phase2'].includes(type) &&
                        ['EchoTime1', 'EchoTime2', 'Units', 'TotalReadoutTime'].includes(field)
                    ) {
                        continue;
                    }
                    if (
                        type === 'fmap/fieldmap' &&
                        ['EchoTime__fmap', 'EchoTime1', 'EchoTime2', 'TotalReadoutTime'].includes(field)
                    ) {
                        continue;
                    }
                    // Skip all metadata in perf/m0scan except for RepetitionTimePreparation
                    if (type === 'perf/m0scan' && field !== 'RepetitionTimePreparation') {
                        continue;
                    }
                    // Deal with different metadata standards for pet/pet and pet/blood
                    if (type === 'pet/blood' && !section.includes('Blood')) {
                        continue;
                    }
                    if (type === 'pet/pet' && section.includes('Blood')) {
                        continue;
                    }
                    // TODO - Need to come back to this and make the underlying code better at accounting for these
                    if (type.startsWith('func') && ['VolumeTiming', 'Units'].includes(field)) {
                        continue;
                    }
                    //MEG data is weird sometimes, especially when certain metadata field values are objects
                    if (
                        type === 'meg/meg' &&
                        [
                            'AssociatedEmptyRoom',
                            'MEGCoordinateSystem',
                            'MEGCoordinateUnits',
                            'SoftwareFilters',
                            'HardwareFilters',
                            'HeadCoilCoordinates',
                            'AnatomicalLandmarkCoordinates',
                        ].includes(field)
                    ) {
                        continue;
                    }

                    // get the metadata from the metadata.yaml
                    const details = metadataInfo[field] || {};
                    details.default_value = this.setDefaultValue(details);
                    details.type = this.parseType(details);

                    let fieldData = { field, details };

                    if (metadata === 'required' && !result.required.some((item) => item.field === fieldData.field))
                        result.required.push(fieldData);

                    if (
                        metadata === 'recommended' &&
                        !result.recommended.some((item) => item.field === fieldData.field)
                    )
                        result.recommended.push(fieldData);

                    if (metadata === 'optional' && !result.optional.some((item) => item.field === fieldData.field))
                        result.optional.push(fieldData);

                    //fields with level
                    const level = metadata.level || '';
                    if (level === 'required' && !result.required.some((item) => item.field === fieldData.field)) {
                        result.required.push(fieldData);
                    } else if (
                        level === 'recommended' &&
                        !result.recommended.some((item) => item.field === fieldData.field)
                    ) {
                        result.recommended.push(fieldData);
                    } else if (
                        level === 'optional' &&
                        !result.optional.some((item) => item.field === fieldData.field)
                    ) {
                        result.optional.push(fieldData); // Include optional fields in the recommended list
                    }

                    //fields with level_addendum
                    const levelAddendum = metadata.level_addendum || '';
                    if (levelAddendum.includes('required if') || levelAddendum.includes('required when')) {
                        const obj = { ...fieldData, level: 'required', condition: levelAddendum };
                        if (!result.conditional.some((item) => item.field === fieldData.field))
                            result.conditional.push(obj);
                    } else if (levelAddendum.includes('recommended if') || levelAddendum.includes('recommended when')) {
                        const obj = { ...fieldData, level: 'recommended', condition: levelAddendum };
                        if (!result.conditional.some((item) => item.field === fieldData.field))
                            result.conditional.push(obj);
                    }
                }
            }

            //remove required fields which are in conditional

            result.required = result.required.filter((item: any) => {
                return !result.conditional.some((conditionalItem: any) => {
                    return conditionalItem.field === item.field;
                });
            });

            //remove recommended fields which are in conditional

            result.recommended = result.recommended.filter((item: any) => {
                return !result.conditional.some((conditionalItem: any) => {
                    return conditionalItem.field === item.field;
                });
            });

            // remove optional fields which are in conditional

            result.optional = result.optional.filter((item: any) => {
                return !result.conditional.some((conditionalItem: any) => {
                    return conditionalItem.field === item.field;
                });
            });

            return result;
        },
        generateValidationRules(fieldsMetadata: {
            required: never[];
            recommended: never[];
            optional: never[];
            conditional: never[];
        }) {
            const rules = {};

            // For required fields
            fieldsMetadata.required.forEach((item: { field: string | number }) => {
                rules[item.field] = [
                    { required: true, message: `${item.field} is required`, trigger: 'change' }, //change checks in real time
                ];
                this.addNumericValidationRule(rules, item);
                this.addArrayValidationRule(rules, item);
            });

            // For recommended fields
            fieldsMetadata.recommended.forEach((item: { field: string | number }) => {
                rules[item.field] = [];
                this.addNumericValidationRule(rules, item);
                this.addArrayValidationRule(rules, item);
            });

            // For optional fields

            fieldsMetadata.optional.forEach((item: { field: string | number }) => {
                rules[item.field] = [];
                this.addNumericValidationRule(rules, item);
                this.addArrayValidationRule(rules, item);
            });

            // For conditional fields
            fieldsMetadata.conditional.forEach((item: { level: string; field: string | number; condition: string }) => {
                if (item.level === 'required') {
                    rules[item.field] = [
                        {
                            validator: (
                                rule: any,
                                value: string | null,
                                callback: (arg0: Error | undefined) => void
                            ) => {
                                // Condition: "`fieldName` is true|false"
                                // let matches = item.condition.match(/`(\w+)` is (true|false)/);
                                let matches = item.condition.match(/`(\w+)`\s+is\s+`(true|false)`/i);
                                if (matches) {
                                    const fieldName = matches[1];
                                    const expectedValue = matches[2];
                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        this.formData[fieldName] === expectedValue &&
                                        expectedValue &&
                                        (value == null || value === '')
                                    ) {
                                        callback(new Error('Required because ' + fieldName + ' == ' + expectedValue));
                                        return;
                                    }
                                }
                                // Condition: "`fieldName` is defined as `value`"
                                // matches = item.condition.match(/`(\w+)` is defined as `(\w+)`/);
                                matches = item.condition.match(/`(\w+)`\s+is\s+defined\s+as\s+`(\w+)`/i);
                                if (matches) {
                                    const fieldName = matches[1];
                                    const expectedValue = matches[2];
                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        String(this.formData[fieldName]) === expectedValue &&
                                        !value
                                    ) {
                                        callback(new Error('Required because ' + fieldName + ' == ' + expectedValue));
                                        return;
                                    }
                                }

                                // Condition: "`fieldName` is `value`"
                                // matches = item.condition.match(/`(\w+)` is `(\w+)`/);
                                matches = item.condition.match(/`(\w+)`\s+is\s+`(\w+)`/i);
                                if (matches) {
                                    const fieldName = matches[1];
                                    const expectedValue = matches[2];
                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        String(this.formData[fieldName]) === expectedValue &&
                                        !value
                                    ) {
                                        callback(new Error('Required because ' + fieldName + ' == ' + expectedValue));
                                        return;
                                    }
                                }

                                // required if PETRadioChemistry.fields.ModeOfAdministration == 'bolus-infusion'
                                // with pet/pet the bids yaml file follows structure of section.fields.field
                                //lets extract the field name from the condition

                                matches = item.condition.match(/(\w+)\.fields\.(\w+)\s+==\s+['"]([\w-]+)['"]/i);
                                if (matches) {
                                    // const section = matches[1];
                                    const fieldName = matches[2];
                                    const expectedValue = matches[3];
                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        String(this.formData[fieldName]) === expectedValue &&
                                        !value
                                    ) {
                                        callback(new Error('Required because ' + fieldName + ' == ' + expectedValue));
                                        return;
                                    }
                                }

                                // required if `ArterialSpinLabelingType` is `PCASL` or `CASL`
                                matches = item.condition.match(/`(\w+)`\s+is\s+`(\w+)`\s+or\s+`(\w+)`/);
                                if (matches) {
                                    const fieldName = matches[1];
                                    const expectedValue1 = matches[2];
                                    const expectedValue2 = matches[3];

                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        (String(this.formData[fieldName]) === expectedValue1 ||
                                            String(this.formData[fieldName]) === expectedValue2) &&
                                        !value
                                    ) {
                                        callback(
                                            new Error(
                                                'Required because ' +
                                                    fieldName +
                                                    ' == ' +
                                                    expectedValue1 +
                                                    ' or ' +
                                                    expectedValue2
                                            )
                                        );
                                        return;
                                    }
                                }

                                // required if required if `ArterialSpinLabelingType` is in [`PCASL`,`CASL`,`PASL`]
                                // is either PCASL or CASL or any other value without brackets
                                matches = item.condition.match(
                                    /`(\w+)`\s+is\s+in\s+\[(`([\w-]+)`(,\s*`([\w-]+)`)*\s*)+\]/
                                );
                                if (matches) {
                                    const fieldName = matches[1];
                                    const expectedValues = matches[2].split(',').map((item: any) => item.trim());
                                    //get rid of backticks
                                    expectedValues.forEach((item: any, index: any) => {
                                        expectedValues[index] = item.replace(/`/g, '');
                                    });
                                    if (
                                        Object.prototype.hasOwnProperty.call(this.formData, fieldName) &&
                                        expectedValues.includes(String(this.formData[fieldName])) &&
                                        !value
                                    ) {
                                        callback(
                                            new Error(
                                                'Required because ' + fieldName + ' == ' + expectedValues.join(' or ')
                                            )
                                        );
                                        return;
                                    }
                                }

                                callback();
                            },
                            trigger: 'change',
                        },
                    ];

                    this.addNumericValidationRule(rules, item);
                    this.addArrayValidationRule(rules, item);
                }
                this.addNumericValidationRule(rules, item);
                this.addArrayValidationRule(rules, item);
            });

            // No special rules for recommended as they are optional, but you can add if needed
            return rules;
        },
        addNumericValidationRule(rules, item) {
            if (['number', 'integer'].includes(item.details && item.details.type)) {
                if (!rules[item.field]) {
                    rules[item.field] = [];
                }
                rules[item.field].push({
                    validator: (rule, value, callback) => {
                        if (value == null) value = this.formData[item.field];
                        let stringValue = `${value}`; // Convert value to string
                        if (stringValue !== 'null' && stringValue !== 'undefined' && stringValue !== '') {
                            if (item.details.type === 'array' && item.details.items.type === 'number') {
                                if (stringValue.includes(',')) {
                                    // Validate for comma-separated numbers
                                    if (!stringValue.split(',').every((part) => this.isNumeric(part.trim()))) {
                                        callback(
                                            new Error(
                                                'Please enter a valid number or a comma-separated list of numbers'
                                            )
                                        );
                                    }
                                }
                                callback();
                            }
                            if (!this.isNumeric(stringValue)) {
                                callback(new Error('Please enter a valid number'));
                            }
                            callback();
                        }
                    },
                    trigger: 'change',
                });
            }
        },

        addArrayValidationRule(rules, item) {
            if (item.details && item.details.type === 'array') {
                if (!rules[item.field]) {
                    rules[item.field] = [];
                }
                rules[item.field].push({
                    validator: (rule, value, callback) => {
                        const validation = this.getArrayValidation(value, item);
                        if (value != null && validation !== true) {
                            callback(new Error(validation));
                        } else {
                            callback();
                        }
                    },
                    trigger: 'change',
                });
            }
        },

        getArrayValidation(value, item) {
            // prevent user from entering [] or [""]
            // add check to prevent from entering brackets
            if (value.includes('[') || value.includes(']')) {
                return 'No brackets, only comma separated values';
            }

            if (item.details.items.type === 'number') {
                // If the value is a string that represents a single number or a list of numbers separated by commas
                if (typeof value === 'string') {
                    // If it’s a single number, try to parse it
                    if (!isNaN(Number(value))) {
                        value = Number(value);
                    }
                    // If it's a list of numbers separated by commas
                    else if (value.includes(',')) {
                        // Split the string into an array of strings
                        let stringArray = value.split(',');

                        // Check if every item in the string array represents a number
                        if (stringArray.every((item: any) => !isNaN(Number(item)))) {
                            value = stringArray.map(Number); // If all are numbers, parse strings to numbers and update the value to be the number array
                        } else {
                            return 'Every item in the list should be a number';
                        }
                    } else {
                        return 'The value should be a number or a list of numbers separated by commas';
                    }
                }

                // Check if value is a number
                if (typeof value === 'number') return true;

                // Check if value is an array
                if (Array.isArray(value)) {
                    // Check if array is empty
                    if (value.length === 0) return true;
                    // Check if array has empty string
                    if (value.length === 1 && value[0] === '') return true;
                    // Check if array has only number values
                    if (value.every((item: any) => typeof item === 'number')) return true;
                }

                return 'The value should be a number or an array of numbers';
            }
            return true;
        },

        setDefaultValue(details: { type: null; anyOf: any[] }) {
            if (details.type != null) return this.parseDefaultValue(details.type);
            if (details?.anyOf?.length > 0) {
                if (details.anyOf[0].type) return this.parseDefaultValue(details.anyOf[0].type);
                else {
                    for (const item of details.anyOf) {
                        if (item.type) return this.parseDefaultValue(item.type);
                    }
                    return '';
                }
            }
            return '';
        },
        parseType(details: { type: null; anyOf: any[] }) {
            if (details.type != null) return details.type;
            if (details?.anyOf?.length > 0) {
                if (details.anyOf[0].type) return details.anyOf[0].type;
                else {
                    for (const item of details.anyOf) {
                        if (item.type) return item.type;
                    }
                    return 'string';
                }
            }
            return 'string';
        },
        parseDefaultValue(type: string) {
            if (type === 'string') return '';
            if (type === 'number') return null;
            if (type === 'integer') return null;
            if (type === 'boolean') return undefined;
            if (type === 'array') return []; // will help user to identify its an array
            if (type === 'object') return {}; // will help user to identify its an object
            return '';
        },
        isNumeric(value) {
            // return /^(\-?\d+(\.\d+)?)?$/.test(value);
            return /^-?\d+(\.\d+)?$/.test(value);
        },
        getPlaceholderByType(type) {
            if (type === 'string') return 'Enter string';
            if (type === 'number') return 'Enter number';
            if (type === 'integer') return 'Enter integer';
            if (type === 'boolean') return 'Select';
            if (type === 'array') return 'Enter array []';
            if (type === 'object') return 'Enter object {}';
            return undefined;
        },
        formatType(type) {
            //string (bids_uri) -> string
            // number -> number
            // string -> string
            // array -> array
            // object -> object
            return type.split(' ')[0];
        },
        parseOptionsEnum(enumArray) {
            // return enumArray;
            const array = enumArray.map((item: any) => {
                if (typeof item === 'object') {
                    // "$ref": "objects.enums.CASL.value"
                    if (item.$ref) {
                        // objects.enums.CASL.value -> CASL
                        // regex to get CASL
                        const regex = /objects.enums.(\w+).value/;
                        const refObject = regex.exec(item.$ref);
                        // Spec PED info contains the phrase "Minus" rather than the actual symbol (-). Correct this here
                        if (refObject[1].endsWith('Minus')) {
                            refObject[1] = refObject[1].replace('Minus', '-');
                        }
                        return { value: refObject[1], label: refObject[1] };
                    }
                }
                return { value: item, label: item };
            });
            return array;
        },
        updateDetailsType(item, newValue) {
            const extractedData = item.details.anyOf.find((item: any) => item.type === newValue);
            if (extractedData.items) {
                item.details.items = extractedData.items;
            }

            item.details.type = newValue;
        },
    },
});
</script>
<style lang="scss">
.modality-form-dialog {
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    margin-top: 5vh !important;
    margin-bottom: 5vh;
}

.modality-form-dialog .el-dialog__body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    padding-top: 10px;
    padding-bottom: 10px;
}

.modality-form-dialog__scroll {
    max-height: calc(90vh - 11rem);
    overflow-x: hidden;
    overflow-y: auto;
}
</style>

<style scoped>
.editModalityInputItem {
    margin-top: 20px;
}
.condition-text {
    color: #999;
    font-size: 0.8rem;
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
}
::v-deep .el-form-item__label {
    font-size: 12px; /* Adjust the font size as required */
}
.el-row {
    width: 100%;
}
.centered-content {
    text-align: center;
}

.required-bg {
    background: var(--el-color-primary-light-9);
    padding-left: 10px;
}

.recommended-bg {
    background: var(--panel-muted);
    padding-left: 10px;
}

.optional-bg {
    background: var(--el-color-primary-light-9);

    padding-left: 10px;
}

.grid-content {
    border-radius: 4px;
    padding-bottom: 1rem;
}

.input-fullwidth {
    padding-right: 10px;
}
</style>
```
