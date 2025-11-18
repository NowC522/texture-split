<template>
    <a-config-provider :theme="{ token: { colorPrimary: '#00b96b' } }">
        <div class="texture-root">

            <div class="top-tools">
                <div style="display: flex; gap: 8px;">
                    <a-button shape="round" type="primary"> 打开文件夹</a-button>
                    <a-button shape="round" type="primary" @click="openImage" :disabled="disable"> 加载图片</a-button>
                    <a-button shape="round" type="primary" danger @click="onClickClear"> 清理场景 </a-button>
                    <!-- <a-popover trigger="click">
                            <template #content>
                                <SketchPicker />
                            </template>
<a-button>Click me</a-button>
</a-popover> -->
                </div>


                <div>
                    <div style="margin-right: 5px;">
                        <a-button shape="round" type="primary" @click="exploadImage" :disabled="disableExportImage">
                            导出图片 </a-button>
                    </div>
                </div>

            </div>

            <div class="content-root">
                <div class="main-controller">
                    <div class="canvas-container">
                        <!-- <canvas ref="canvasRef"></canvas> -->
                        <div id="canvas-draw"></div>

                        <div class="scale-container">
                            <a-button type="text" :icon="h(PlusOutlined)" @click="onScaleAdd" />
                            <span class="title">{{ curScale }}%</span>
                            <a-button type="text" :icon="h(MinusOutlined)" @click="onScaleSub" />
                        </div>
                    </div>
                    <div class="tools-container">
                        <div class="rect-title">
                            <div>矩形列表({{ splitList.length }})</div>
                            <a-button type="text" :icon="h(PlusCircleOutlined)" @click="addRectFrom"></a-button>

                        </div>
                        <div class="rect-container">
                            <div class="from-inpit" :key="index" v-for="(form, index) in splitList">

                                <div style="display: flex;justify-content: flex-end;">

                                    <a-typography-text type="success" v-if="form.status == 1">导出成功</a-typography-text>
                                    <a-typography-text type="danger"
                                        v-else-if="form.status == 2">导出失败</a-typography-text>


                                    <a-button style="margin-bottom: 5px;" type="text" size="small"
                                        :icon="h(DeleteOutlined)" @click="onDelSprite(index)">
                                    </a-button>
                                </div>
                                <div class="input-group">
                                    <span class="number-title">FileName:</span>
                                    <a-input v-model:value="form.fileName" size="small" />
                                    <!-- <input v-model="form.fileName" class="number-input"></input> -->
                                </div>
                                <div class="input-group">
                                    <span class="number-title">X:</span>
                                    <a-input-number v-model:value="form.x" size="small" keyboard :min="0"
                                        v-model="form.x" @change="onChangeRect($event, index, 'x')" />

                                </div>
                                <div class="input-group">
                                    <span class="number-title">Y:</span>
                                    <a-input-number v-model:value="form.y" size="small" keyboard :min="0"
                                        v-model="form.x" @change="onChangeRect($event, index, 'y')" />
                                </div>
                                <div class="input-group">
                                    <span class="number-title">Width:</span>
                                    <a-input-number v-model:value="form.width" size="small" keyboard :min="0"
                                        v-model="form.x" @change="onChangeRect($event, index, 'width')" />
                                </div>
                                <div class="input-group">
                                    <span class="number-title">Height:</span>
                                    <a-input-number v-model:value="form.height" size="small" keyboard :min="0"
                                        v-model="form.x" @change="onChangeRect($event, index, 'height')" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    </a-config-provider>
</template>

<script setup lang="ts">
import "@leafer-in/editor";
import "@leafer-in/export";
import "@leafer-in/text-editor";
import { onMounted, ref, h, computed } from 'vue';
import { App, Group, Image, Rect, DragEvent, BoundsEvent } from 'leafer-ui';
import { DeleteOutlined, MinusOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons-vue';

let { keyShift } = { keyShift: false }
let leaferApp: App = null!;
let leaferGroup: Group = null!;
let leaferGridGroup: Group = null! // 用于存储格子组，方便后续清除
const leaferImage = ref<Image>(null!)

const disable = ref(false)
const disableExportImage = computed(() => {
    console.log("leaferImage != null && splitList.value.length > 0", leaferImage == null && splitList.value.length == 0)
    console.log(splitList.value.length)
    if (!leaferImage.value) {
        return true
    }
    if (splitList.value.length == 0) {
        return true
    }
    return false
})

const curScale = ref(100)
const splitList = ref<{
    status: number
    rect: Rect,
    fileName: string,
    x: number, y: number, width: number, height: number
}[]>([])


window.addEventListener('keydown', (event) => {
    // 判断 Shift 键是否按下
    const isShiftPressed = event.shiftKey;
    // 判断 Ctrl 键是否按下（Windows/Linux 用 ctrlKey，macOS 用 metaKey 对应 Command 键）
    // const isCtrlPressed = event.ctrlKey || event.metaKey;
    keyShift = isShiftPressed
    // keyCtrl = isCtrlPressed
});

window.addEventListener('keyup', (event) => {
    // 判断 Shift 键是否按下
    const isShiftPressed = event.shiftKey;
    // 判断 Ctrl 键是否按下（Windows/Linux 用 ctrlKey，macOS 用 metaKey 对应 Command 键）
    // const isCtrlPressed = event.ctrlKey || event.metaKey;
    keyShift = isShiftPressed
    // keyCtrl = isCtrlPressed
});

const openImage = async () => {
    if (disable.value) { return }
    const options = {
        title: '选择文件',
        filters: [
            { name: '图片', extensions: ['jpg', 'png', 'gif'] }
        ],
        properties: ['openFile'], // 允许选择多个文件
    };
    const paths = await window.api.selectImage(options);
    if (paths && paths.length > 0) {
        console.log(paths)
        leaferImage.value = new Image({
            url: "file://" + paths[0],
        })
        leaferGroup?.add(leaferImage.value)
        disable.value = true
    }
}

const addRectFrom = () => {
    const index = splitList.value.length;
    const rect = new Rect({
        x: 0,
        y: 0,
        width: 200,
        height: 200,
        fill: 'rgba(220, 220, 220, 0.1)',
        strokeWidth: 2,
        stroke: 'rgba(255, 0, 0, 1)',
        editable: true,
        zIndex: 99,
        event: {
            [DragEvent.DRAG]: function (event: any) {
                splitList.value[index].x = Math.round(event.target.x)
                splitList.value[index].y = Math.round(event.target.y)
            },
            [BoundsEvent.INNER]: function (event: any) {
                splitList.value[index].width = Math.round(event.width)
                splitList.value[index].height = Math.round(event.height)
            },
        }
    })
    leaferGroup?.add(rect)
    splitList.value.push({
        status: 0,
        fileName: "split-image-" + splitList.value.length,
        rect: rect,
        x: 0, y: 0, width: 50, height: 50
    })
}

const onDelSprite = (index: number) => {
    if (index > splitList.value.length) {
        return
    }
    const ele = splitList.value[index]
    ele.rect.remove()
    splitList.value.splice(index, 1)
}

// const render = () => {
//     if (!canvasRef.value || !image.value || !offscreenCanvas.value) return;
//     const displayCanvas = canvasRef.value;
//     if (displayCanvas == null) { return }


//     const offscreen = offscreenCanvas.value;
//     const scaleRatio = curScale.value / 100;

//     // 1. 计算缩放后的图片尺寸
//     const scaledWidth = image.value.width * scaleRatio;
//     const scaledHeight = image.value.height * scaleRatio;

//     // 2. 离屏Canvas绘制（避免闪烁）
//     const offscreenCtx = offscreen.getContext('2d');
//     if (!offscreenCtx) return;
//     // 重置离屏Canvas尺寸
//     offscreen.width = scaledWidth;
//     offscreen.height = scaledHeight;
//     // 清空离屏Canvas
//     offscreenCtx.clearRect(0, 0, scaledWidth, scaledHeight);

//     // 2.1 绘制缩放后的图片
//     offscreenCtx.drawImage(
//         image.value,
//         0, 0, image.value.width, image.value.height, // 原始尺寸
//         0, 0, scaledWidth, scaledHeight // 缩放后尺寸
//     );

//     // 2.2 绘制所有已保存的矩形（应用缩放）
//     offscreenCtx.strokeStyle = 'red';
//     offscreenCtx.lineWidth = rect.lineWidth;
//     offscreenCtx.strokeRect(
//         rect.x * scaleRatio,
//         rect.y * scaleRatio,
//         rect.width * scaleRatio,
//         rect.height * scaleRatio
//     );

//     // 3. 复制离屏Canvas到显示Canvas
//     const displayCtx = displayCanvas.getContext('2d');
//     if (!displayCtx) return;
//     // 重置显示Canvas尺寸（可选：可固定Canvas尺寸，通过CSS显示滚动条）
//     displayCanvas.width = scaledWidth;
//     displayCanvas.height = scaledHeight;
//     // 清空并复制
//     displayCtx.clearRect(0, 0, scaledWidth, scaledHeight);
//     displayCtx.drawImage(offscreen, 0, 0);
// };

onMounted(() => {
    leaferApp = new App({
        view: 'canvas-draw', editor: {
            boxSelect: false,
            multipleSelect: false
        },
        wheel: {
            disabled: false,
            zoomMode: true
        }
    })

    leaferGroup = new Group({ draggable: true })
    leaferApp.tree.add(leaferGroup)
    drawZebraBackground()

    window.addEventListener('resize', handleResize)
})

const onChangeRect = (_: any, index: number, type: string) => {
    const ele = splitList.value[index]
    if (type == "x") {
        ele.rect.x = ele.x
    } else if (type == "y") {
        ele.rect.y = ele.y
    } else if (type == 'width') {
        ele.rect.width = ele.width
    } else if (type == 'height') {
        ele.rect.height = ele.height
    }
}


// 窗口大小变化时触发
const handleResize = () => {
    if (!leaferApp) return
    // 2. 重新绘制斑马纹（先清除旧背景）
    drawZebraBackground()
}

// 绘制斑马纹背景
const drawZebraBackground = () => {
    if (leaferGridGroup) {
        leaferApp.remove(leaferGridGroup) // 移除格子组 
    }

    const gridSize = 15
    // 2. 创建格子组（用于批量管理格子）
    const gridGroup = new Group()

    // 计算需要绘制的格子数量（覆盖整个画布）
    //@ts-ignore
    const cols = Math.ceil(leaferApp.width / gridSize)
    //@ts-ignore
    const rows = Math.ceil(leaferApp.height / gridSize)

    // 循环绘制格子（交替显示白色方块）
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            // 奇偶行交替显示白色格子（形成斑马纹）
            if ((i + j) % 2 === 0) {
                const grid = new Rect({
                    x: i * gridSize,
                    y: j * gridSize,
                    width: gridSize,
                    height: gridSize,
                    fill: '#f0f0f0' // 白色格子，叠加在灰色底上
                })
                gridGroup.add(grid)
            }
        }
    }

    // 将格子组添加到画布（设置半透明，增强层次感）
    gridGroup.opacity = 0.5
    gridGroup.zIndex = -98
    leaferApp.tree.add(gridGroup)
    leaferGridGroup = gridGroup
}


const onScaleAdd = () => {
    let v = curScale.value
    if (keyShift) { v += 10 }
    else { v += 1 }
    curScale.value = Number(v.toFixed(1))
    const scale = parseFloat((curScale.value / 100).toFixed(2))
    if (leaferGroup) {
        leaferGroup.scale = { x: scale, y: scale }
    }

}

const onScaleSub = () => {
    let v = curScale.value
    if (keyShift) { v -= 10 }
    else { v -= 1 }
    curScale.value = Number(v.toFixed(1))
    const scale = parseFloat((curScale.value / 100).toFixed(2))
    if (leaferGroup) {
        leaferGroup.scale = { x: scale, y: scale }
    }
}
const getFileExtension = (filename: string): string => {
    // 处理空字符串或没有后缀的情况
    if (!filename || typeof filename !== 'string') return '';

    const lastDotIndex = filename.lastIndexOf('.');
    // 如果没有 . 或 . 在最后一位（如 "file."），则没有后缀
    if (lastDotIndex === -1 || lastDotIndex === filename.length - 1) {
        return '';
    }

    // 截取 . 后面的部分（转小写统一格式，可选）
    return filename.slice(lastDotIndex + 1).toLowerCase();
}

const exploadImage = async () => {
    const folder = await window.api.selectFolder({})
    const fileType = getFileExtension(leaferImage.value.url)
    if (folder && folder.length > 0) {
        for (let i = 0; i < splitList.value.length; i++) {

            const conf = splitList.value[i]
            const result = await leaferImage.value.export("png", {
                clip: {
                    x: conf.x, y: conf.y, width: conf.width, height: conf.height
                }
            })
            console.log(conf.rect)
            const ret = await window.api.saveImage({
                path: folder[0],
                fileName: conf.fileName,
                type: fileType as any
            }, result.data)

            console.log(ret)

            conf.status = ret ? 1 : 0
        }
    }

    // console.log(folder)

    // console.log(result)
}


const onClickClear = () => {
    splitList.value = []
    leaferGroup.removeAll()
    leaferImage.value = null!
    disable.value = false
}



</script>