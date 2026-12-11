const mongoose = require('mongoose');
const { create, get, list, edit } = require('../orders');
const orderData = require('../data/order1.json');
const productTestHelper = require('./test-utils/productTestHelper');

describe('Orders Module', () => {

    let createdOrder;

    beforeAll(async () => {
        await productTestHelper.setupTestData();
        await productTestHelper.createTestOrders(5);
    }, 60000);

    afterAll(async () => {
        const orderIds = [
            ...productTestHelper.testOrderIds
        ];

        if (createdOrder) {
            orderIds.push(createdOrder._id);
        }

        await mongoose.model('Order').deleteMany({
            _id: { $in: orderIds }
        });

        productTestHelper.testOrderIds = [];

        await productTestHelper.cleanupTestData();
        await mongoose.disconnect();
    }, 60000);

    describe('list', () => {

        it('should list orders', async () => {
            const orders = await list();

            expect(orders.length).toBeGreaterThan(4);
        });

    });

    describe('create', () => {

        it('should create an order', async () => {
            createdOrder = await create({
                ...orderData,
                products: productTestHelper.testProductIds.slice(0, 2)
            });

            expect(createdOrder).toBeDefined();

            expect(createdOrder.buyerEmail)
                .toBe(orderData.buyerEmail);
        });

    });

    describe('get', () => {

        it('should get an order by id', async () => {
            const order = await get(createdOrder._id);

            expect(order).toBeDefined();

            expect(order._id)
                .toBe(createdOrder._id);
        });

    });

    describe('edit', () => {

        it('should edit an order', async () => {
            const change = {
                status: 'COMPLETED'
            };

            const editedOrder = await edit(
                createdOrder._id,
                change
            );

            expect(editedOrder).toBeDefined();

            expect(editedOrder.status)
                .toBe('COMPLETED');
        });

    });

});